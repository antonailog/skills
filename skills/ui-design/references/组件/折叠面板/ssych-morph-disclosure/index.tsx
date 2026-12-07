// 来源: https://ui.ssych.com/library/morph-disclosure | 许可证: MIT
// 移植说明: 保留原作 MorphDisclosure 与 control-classes，以 3 行列表演示首行默认展开、其余折叠行联动压暗（onOpenChange）、键值悬停聚焦与 Esc 收起

"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import { MorphDisclosure, type MorphSpec } from "./morph-disclosure"

interface ProjectRow {
  id: string
  title: string
  tag: string
  summary: string
  specs: MorphSpec[]
  defaultOpen?: boolean
}

const PROJECTS: ProjectRow[] = [
  {
    id: "ledger",
    title: "Ledger console",
    tag: "Agent console",
    summary:
      "An operator surface for agents that reconcile a ledger: approval queues, a live stream of what the agent is doing, and a way to correct it before anything leaves the system.",
    specs: [
      { label: "Role", value: "Product design" },
      { label: "Year", value: "2025" },
      { label: "Surface", value: "Operator console" },
      { label: "Screens", value: "14" },
    ],
    defaultOpen: true,
  },
  {
    id: "dispatch",
    title: "Dispatch router",
    tag: "Routing engine",
    summary:
      "Policy editor and trace inspector for high-volume webhook routing, showing fallback hops, retry windows, and dead-letter replay without leaving the table.",
    specs: [
      { label: "Role", value: "Design systems" },
      { label: "Year", value: "2025" },
      { label: "Throughput", value: "42k req/s" },
      { label: "Screens", value: "9" },
    ],
  },
  {
    id: "settlement",
    title: "Settlement audit",
    tag: "Compliance",
    summary:
      "Line-by-line payout verification for treasury reviewers, pairing source invoices with automated exception flags and exportable sign-off trails.",
    specs: [
      { label: "Role", value: "Interaction design" },
      { label: "Year", value: "2024" },
      { label: "Regions", value: "18" },
      { label: "Screens", value: "11" },
    ],
  },
]

export default function SsychMorphDisclosureDemo() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    ledger: true,
  })

  const anyOpen = Object.values(openIds).some(Boolean)

  return (
    <div className="flex w-full justify-center">
      <div className="flex w-full max-w-[380px] flex-col gap-2">
        {PROJECTS.map((project) => {
          const isOpen = !!openIds[project.id]
          const dimmed = anyOpen && !isOpen
          return (
            <MorphDisclosure
              key={project.id}
              title={project.title}
              tag={project.tag}
              summary={project.summary}
              specs={project.specs}
              defaultOpen={project.defaultOpen ?? false}
              onOpenChange={(next) =>
                setOpenIds((prev) => ({ ...prev, [project.id]: next }))
              }
              className={cn(
                "w-full transition-opacity duration-200",
                dimmed ? "opacity-50 hover:opacity-85" : "opacity-100",
              )}
            />
          )
        })}
      </div>
    </div>
  )
}
