// 来源：https://ui.shadcn.com/docs/ai-elements/base/chain-of-thought （shadcn/ui，MIT；Trace 取自 base-rhea 样式 trace.json）
// 移植：useChat + createChat 假流换成本地计时器（play.ts），挂载即播放，「重放」换 key 重来；原作 Demo 初始先显示完整记录、点 Replay 才播，这里改成自动播。
// collapsible、message、bubble、badge、code-block 用 base-rhea 版复制进来；shimmer 工具类改成 shadcn-cot.css 里带前缀的选择器；IconPlaceholder 换 lucide。
// 原作 demo 三步都成功；「一步失败」切换是加的：让 searchWeb 走组件自带的 output-error 分支（红色错误块 + 总行「1 failed」），错误文案是编的

import * as React from "react"
import { useState } from "react"
import {
  ArrowUpRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  GlobeIcon,
  LoaderCircleIcon,
  RotateCcwIcon,
} from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { Badge, CodeBlock, CodeBlockContent } from "./badge-code-block"
import { Bubble, BubbleContent, Message, MessageContent } from "./chat"
import { usePlay, words } from "./play"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "./trace"
import "./shadcn-cot.css"

const VARIANTS = [
  { key: "ok", label: "全部成功" },
  { key: "fail", label: "一步失败" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

// ai 包 UIMessage 工具 part 的最小自声明
type ToolState = "input-available" | "output-available" | "output-error"
type ToolBase = { toolCallId: string; state: ToolState; errorText?: string }
type StepPart = ToolBase &
  (
    | {
        type: "tool-searchWeb"
        input: { query: string }
        output?: { results: { title: string; url: string }[] }
      }
    | {
        type: "tool-readBuildLog"
        input: { deployment: string }
        output?: { log: string }
      }
    | {
        type: "tool-searchCode"
        input: { query: string }
        output?: { files: string[] }
      }
  )

const QUESTION = "Why is the checkout deploy so slow?"
const ANSWER =
  "Image optimization takes almost four minutes because its cache key includes the commit hash. Key it on the image directory instead."

function StatusIcon({ status }: { status?: "running" | "error" }) {
  if (status === "running") {
    return <LoaderCircleIcon className="animate-spin" />
  }

  return status === "error" ? <CircleAlertIcon /> : <CircleCheckIcon />
}

function Step({
  title,
  status,
  defaultOpen,
  children,
}: {
  title: string
  status?: "running" | "error"
  defaultOpen?: boolean
  children?: React.ReactNode
}) {
  const line = (
    <TraceLine status={status}>
      <TraceIcon>
        <StatusIcon status={status} />
      </TraceIcon>
      <TraceTitle>{title}</TraceTitle>
    </TraceLine>
  )

  if (!children) {
    return line
  }

  return (
    <TraceCollapsible defaultOpen={defaultOpen}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>{children}</TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function StepRow({ part, streaming }: { part: StepPart; streaming: boolean }) {
  const status =
    part.state === "output-available"
      ? undefined
      : part.state === "output-error" || !streaming
        ? "error"
        : "running"
  const verb = (running: string, done: string, failed: string) =>
    status === "running" ? running : status === "error" ? failed : done
  const error = part.state === "output-error" && (
    <CodeBlock size="sm" variant="destructive">
      <CodeBlockContent wrap className="max-h-64">
        {part.errorText}
      </CodeBlockContent>
    </CodeBlock>
  )

  if (part.type === "tool-searchWeb") {
    return (
      <Step
        status={status}
        title={`${verb("Searching", "Searched", "Failed to search")} the web for ${part.input?.query}`}
      >
        {error ||
          (part.output && (
            <Trace>
              {part.output.results.map((result) => (
                <a
                  key={result.url}
                  href={result.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <TraceLine>
                    <TraceIcon>
                      <GlobeIcon />
                    </TraceIcon>
                    <TraceTitle>
                      {result.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </TraceTitle>
                    <TraceIcon>
                      <ArrowUpRightIcon />
                    </TraceIcon>
                  </TraceLine>
                </a>
              ))}
            </Trace>
          ))}
      </Step>
    )
  }

  if (part.type === "tool-readBuildLog") {
    return (
      <Step
        status={status}
        defaultOpen
        title={`${verb("Reading", "Read", "Failed to read")} the build log for ${part.input?.deployment}`}
      >
        {error ||
          (part.output && (
            <CodeBlock size="sm">
              <CodeBlockContent wrap className="max-h-64">
                {part.output.log}
              </CodeBlockContent>
            </CodeBlock>
          ))}
      </Step>
    )
  }

  return (
    <Step
      status={status}
      title={`${verb("Searching", "Searched", "Failed to search")} the code for ${part.input?.query}`}
    >
      {error ||
        (part.output && (
          <div className="flex flex-wrap gap-1.5">
            {part.output.files.map((file) => (
              <Badge key={file} variant="secondary" className="font-mono">
                {file}
              </Badge>
            ))}
          </div>
        ))}
    </Step>
  )
}

function ChainOfThought({
  steps,
  streaming,
  answering,
}: {
  steps: StepPart[]
  streaming: boolean
  answering: boolean
}) {
  const [open, setOpen] = React.useState<boolean>()
  const running = streaming && !answering
  const failed = steps.filter((part) => part.state === "output-error").length
  const status = running ? "running" : failed > 0 ? "error" : undefined

  return (
    <Trace>
      <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine status={status}>
            <TraceIcon>
              <StatusIcon status={status} />
            </TraceIcon>
            <TraceTitle>
              {running
                ? "Researching"
                : `Researched in ${steps.length} steps${failed > 0 ? `, ${failed} failed` : ""}`}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace>
            {steps.map((part) => (
              <StepRow
                key={part.toolCallId}
                part={part}
                streaming={streaming}
              />
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}

/** 原作 chat 脚本里的三步工具调用 */
function script(fail: boolean): { start: StepPart; end: StepPart }[] {
  return [
    {
      start: { type: "tool-readBuildLog", toolCallId: "t1", state: "input-available", input: { deployment: "dpl_8Kx2" } },
      end: {
        type: "tool-readBuildLog",
        toolCallId: "t1",
        state: "output-available",
        input: { deployment: "dpl_8Kx2" },
        output: { log: "install    41s\ncompile    38s\nimages   3m 52s" },
      },
    },
    {
      start: { type: "tool-searchWeb", toolCallId: "t2", state: "input-available", input: { query: "next.js image cache key" } },
      end: fail
        ? {
            type: "tool-searchWeb",
            toolCallId: "t2",
            state: "output-error",
            input: { query: "next.js image cache key" },
            errorText: "TypeError: fetch failed (ETIMEDOUT after 10000ms)",
          }
        : {
            type: "tool-searchWeb",
            toolCallId: "t2",
            state: "output-available",
            input: { query: "next.js image cache key" },
            output: {
              results: [
                {
                  title: "Image component | nextjs.org",
                  url: "https://nextjs.org/docs/app/api-reference/components/image",
                },
                {
                  title: "Build cache | vercel.com",
                  url: "https://vercel.com/docs/deployments/troubleshoot-a-build",
                },
              ],
            },
          },
    },
    {
      start: { type: "tool-searchCode", toolCallId: "t3", state: "input-available", input: { query: "cacheKey" } },
      end: {
        type: "tool-searchCode",
        toolCallId: "t3",
        state: "output-available",
        input: { query: "cacheKey" },
        output: { files: ["next.config.ts", "scripts/optimize-images.ts"] },
      },
    },
  ]
}

function Run({ fail }: { fail: boolean }) {
  const [steps, setSteps] = useState<StepPart[] | null>(null)
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(true)

  usePlay((at) => {
    at(500, () => setSteps([]))
    script(fail).forEach(({ start, end }, i) => {
      at(20, () => setSteps((s) => [...(s ?? []), start]))
      at(900, () => setSteps((s) => (s ?? []).map((p, j) => (j === i ? end : p))))
    })
    let acc = ""
    for (const w of words(ANSWER)) {
      const next = (acc += w)
      at(20, () => setText(next))
    }
    at(20, () => setBusy(false))
  })

  const streaming = busy && steps !== null

  return (
    <div className="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>{QUESTION}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      {steps && (
        <Message>
          <MessageContent className="gap-4">
            {steps.length > 0 && (
              <ChainOfThought
                steps={steps}
                streaming={streaming}
                answering={text.length > 0}
              />
            )}
            {text && <p>{text}</p>}
          </MessageContent>
        </Message>
      )}
    </div>
  )
}

export default function Demo() {
  const [v, setV] = useState<Variant>("ok")
  const [run, setRun] = useState(0)
  return (
    <div className="shadcn-cot flex w-full flex-col gap-3">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={VARIANTS}
          value={v}
          onChange={(k) => (setV(k), setRun((n) => n + 1))}
        />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </button>
      </div>
      <div className="flex w-full justify-center">
        <Run key={`${v}-${run}`} fail={v === "fail"} />
      </div>
    </div>
  )
}
