// 原作 ai-elements/base/plan 的 PlanDemo；useChat + 模拟 transport 换成 usePlayback
import {
  CircleCheckIcon,
  CircleDotIcon,
  CircleIcon,
  RouteIcon,
} from "lucide-react"

import { Bubble, BubbleContent, Button, Message, MessageContent } from "./chat"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "./trace"
import { streamText, usePlayback, type Frame } from "./use-playback"

type PlanData = {
  title: string
  steps: { title: string; status: "done" | "running" | "pending" }[]
}

const STEPS = [
  "Install @base-ui/react",
  "Replace the Radix imports",
  "Rename asChild to render",
  "Run the type checker",
]

function planAt(current: number): PlanData {
  return {
    title: "Plan: migrate to Base UI",
    steps: STEPS.map((title, index) => ({
      title,
      status:
        index < current ? "done" : index === current ? "running" : "pending",
    })),
  }
}

const QUESTION = "Migrate the dialog components to Base UI."
const FRAMES: Frame<PlanData>[] = [
  ...STEPS.map((_, index) => ({ data: planAt(index), text: "", wait: 1200 })),
  { data: planAt(STEPS.length), text: "", wait: 20 },
  ...streamText(
    planAt(STEPS.length),
    "Migrated Dialog and AlertDialog. The type checker passes."
  ),
]

function PlanRow({
  plan,
  streaming,
}: {
  plan: PlanData
  streaming: boolean
}) {
  const done = plan.steps.filter((step) => step.status === "done").length
  const running = streaming && done < plan.steps.length

  return (
    <TraceCollapsible defaultOpen>
      <TraceCollapsibleTrigger>
        <TraceLine status={running ? "running" : undefined}>
          <TraceIcon>
            <RouteIcon />
          </TraceIcon>
          <TraceTitle>{plan.title}</TraceTitle>
          <TraceDescription>
            {done} of {plan.steps.length} done
          </TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace>
          {plan.steps.map((step) => (
            <TraceLine
              key={step.title}
              status={
                step.status === "pending"
                  ? "pending"
                  : streaming && step.status === "running"
                    ? "running"
                    : undefined
              }
            >
              <TraceIcon>
                {step.status === "done" ? (
                  <CircleCheckIcon />
                ) : step.status === "running" ? (
                  <CircleDotIcon />
                ) : (
                  <CircleIcon />
                )}
              </TraceIcon>
              <TraceTitle>{step.title}</TraceTitle>
            </TraceLine>
          ))}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export function PlanDemo() {
  const { frame, busy, run, replay } = usePlayback(FRAMES)
  const streaming = busy

  return (
    <div className="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>{QUESTION}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      {frame && (
        <Message key={run}>
          <MessageContent className="gap-4">
            <Trace>
              <PlanRow plan={frame.data} streaming={streaming} />
            </Trace>
            {frame.text && <p>{frame.text}</p>}
          </MessageContent>
        </Message>
      )}
      {!busy && (
        <Button
          variant="outline"
          size="sm"
          className="mt-auto self-start"
          onClick={replay}
        >
          Replay
        </Button>
      )}
    </div>
  )
}
