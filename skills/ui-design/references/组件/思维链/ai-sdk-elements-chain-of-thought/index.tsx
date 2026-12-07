// 来源：https://elements.ai-sdk.dev/components/chain-of-thought （vercel/ai-elements，Apache-2.0）
// 移植：chain-of-thought.tsx 原样（@radix-ui/react-use-controllable-state 没装，换成同文件夹手写的同签名 hook）；badge、collapsible 取 ai-elements 仓库自带的 shadcn 版；
// Image 组件（ai-elements image.tsx）只是一个 data URI 的 img，直接写在这里；示例配图原样内嵌（example-image.ts）。
// 原作示例是静态数据（前三步 complete、最后一步 active）；这里用计时器逐步推进：已完成 complete、当前 active、下一步 pending 先露出来，最后全部 complete。「重放」从头再走

import { useEffect, useState } from "react"
import { ImageIcon, RotateCcwIcon, SearchIcon } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtImage,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
} from "./chain-of-thought"
import { exampleImage } from "./example-image"

/** ai-elements image.tsx */
function Image({
  base64,
  mediaType,
  className,
  alt,
}: {
  base64: string
  mediaType: string
  className?: string
  alt?: string
}) {
  return (
    <img
      alt={alt}
      className={cn("h-auto max-w-full overflow-hidden rounded-md", className)}
      src={`data:${mediaType};base64,${base64}`}
    />
  )
}

function Results({ sites }: { sites: string[] }) {
  return (
    <ChainOfThoughtSearchResults>
      {sites.map((website) => (
        <ChainOfThoughtSearchResult key={website}>
          {new URL(website).hostname}
        </ChainOfThoughtSearchResult>
      ))}
    </ChainOfThoughtSearchResults>
  )
}

// 原作示例的四步
const STEPS: { icon?: LucideIcon; label: string; children?: ReactNode }[] = [
  {
    icon: SearchIcon,
    label: "Searching for profiles for Hayden Bleasel",
    children: (
      <Results
        sites={[
          "https://www.x.com",
          "https://www.instagram.com",
          "https://www.github.com",
        ]}
      />
    ),
  },
  {
    icon: ImageIcon,
    label: "Found the profile photo for Hayden Bleasel",
    children: (
      <ChainOfThoughtImage caption="Hayden Bleasel's profile photo from x.com, showing a Ghibli-style man.">
        <Image
          {...exampleImage}
          alt="Example generated image"
          className="aspect-square h-[150px] border"
        />
      </ChainOfThoughtImage>
    ),
  },
  {
    label:
      "Hayden Bleasel is an Australian product designer, software engineer, and founder. He is currently based in the United States working for Vercel, an American cloud application company.",
  },
  {
    icon: SearchIcon,
    label: "Searching for recent work...",
    children: (
      <Results sites={["https://www.github.com", "https://www.dribbble.com"]} />
    ),
  },
]

const TICK = 1600

function Run() {
  // current = 正在进行的那一步；= STEPS.length 时全部完成
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    if (current >= STEPS.length) return
    const id = window.setTimeout(() => setCurrent((c) => c + 1), TICK)
    return () => window.clearTimeout(id)
  }, [current])

  return (
    <ChainOfThought defaultOpen>
      <ChainOfThoughtHeader />
      <ChainOfThoughtContent>
        {STEPS.map((step, i) => {
          if (i > current + 1) return null
          const status =
            i < current ? "complete" : i === current ? "active" : "pending"
          return (
            <ChainOfThoughtStep
              key={step.label}
              icon={step.icon}
              label={step.label}
              status={status}
            >
              {status !== "pending" && step.children}
            </ChainOfThoughtStep>
          )
        })}
      </ChainOfThoughtContent>
    </ChainOfThought>
  )
}

export default function Demo() {
  const [run, setRun] = useState(0)
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full justify-end">
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <RotateCcwIcon className="size-3.5" />
          重放
        </button>
      </div>
      <Run key={run} />
    </div>
  )
}
