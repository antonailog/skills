// 原作 ai-elements/base/task 的 TaskDemo；useChat + 模拟 transport 换成 usePlayback
import * as React from "react"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  LoaderCircleIcon,
} from "lucide-react"

import { Bubble, BubbleContent, Button, Message, MessageContent } from "./chat"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "./trace"
import { streamText, usePlayback, type Frame } from "./use-playback"

type TaskData = {
  title: string
  steps: { title: string; status: "done" | "running" | "error" }[]
}
type TaskPart = { id: string; data: TaskData }

type Status = "running" | "error" | undefined

const TASKS = [
  {
    id: "find",
    title: ["Finding the project files", "Found the project files"],
    steps: [
      ["Searching for generateMetadata", "Searched for generateMetadata"],
      ["Reading app/layout.tsx", "Read app/layout.tsx"],
      ["Reading app/page.tsx", "Read app/page.tsx"],
    ],
  },
  {
    id: "update",
    title: ["Updating the page metadata", "Updated the page metadata"],
    steps: [
      ["Editing app/layout.tsx", "Edited app/layout.tsx"],
      ["Editing app/page.tsx", "Edited app/page.tsx"],
    ],
  },
]

function taskAt(task: (typeof TASKS)[number], done: number): TaskData {
  return {
    title: task.title[done < task.steps.length ? 0 : 1],
    steps: task.steps.slice(0, done + 1).map(([running, finished], index) => ({
      title: index < done ? finished : running,
      status: index < done ? "done" : "running",
    })),
  }
}

const QUESTION = "Add Open Graph metadata to the home page."

// 原作每次 writer.data 用同一个 id 原地替换：这里每帧带上到目前为止的全部任务
const FRAMES: Frame<TaskPart[]>[] = (() => {
  const frames: Frame<TaskPart[]>[] = []
  let parts: TaskPart[] = []
  TASKS.forEach((task) => {
    for (let done = 0; done <= task.steps.length; done++) {
      const part = { id: task.id, data: taskAt(task, done) }
      parts = parts.some((p) => p.id === task.id)
        ? parts.map((p) => (p.id === task.id ? part : p))
        : [...parts, part]
      frames.push({ data: parts, text: "", wait: 900 })
    }
  })
  frames.push(
    ...streamText(
      parts,
      "Added Open Graph defaults to app/layout.tsx and a title, description and image for the home page in app/page.tsx."
    )
  )
  return frames
})()

function getStepStatus(
  status: TaskData["steps"][number]["status"],
  streaming: boolean
): Status {
  if (status === "done") {
    return undefined
  }

  return status === "running" && streaming ? "running" : "error"
}

function StatusIcon({ status }: { status: Status }) {
  if (status === "running") {
    return <LoaderCircleIcon className="animate-spin" />
  }

  return status === "error" ? <CircleAlertIcon /> : <CircleCheckIcon />
}

function TaskRow({
  task,
  streaming,
}: {
  task: TaskData
  streaming: boolean
}) {
  const [open, setOpen] = React.useState<boolean>()
  const steps = task.steps.map((step) => ({
    title: step.title,
    status: getStepStatus(step.status, streaming),
  }))
  const status = steps.some((step) => step.status === "error")
    ? "error"
    : steps.some((step) => step.status === "running")
      ? "running"
      : undefined

  return (
    <TraceCollapsible
      open={open ?? status === "running"}
      onOpenChange={setOpen}
    >
      <TraceCollapsibleTrigger>
        <TraceLine status={status}>
          <TraceIcon>
            <StatusIcon status={status} />
          </TraceIcon>
          <TraceTitle>{task.title}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent keepMounted>
        <Trace>
          {steps.map((step) => (
            <TraceLine key={step.title} status={step.status}>
              <TraceTitle>{step.title}</TraceTitle>
            </TraceLine>
          ))}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export function TaskDemo() {
  const { frame, busy, run, replay } = usePlayback(FRAMES)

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
            {frame.data.length > 0 && (
              <Trace>
                {frame.data.map((part) => (
                  <TaskRow key={part.id} task={part.data} streaming={busy} />
                ))}
              </Trace>
            )}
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
