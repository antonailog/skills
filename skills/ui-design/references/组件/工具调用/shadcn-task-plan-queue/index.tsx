// 来源：https://ui.shadcn.com/docs/ai-elements/base/plan 、/queue 、/task（shadcn/ui，MIT；Trace 取自 base-rhea 样式 trace.json）
// 移植：useChat + createChat 模拟 transport 换成本地计时器（use-playback.ts）；collapsible、message、bubble、button 用 base-rhea 版复制进来；
// shadcn/tailwind.css 的 shimmer 工具类改成 tpq.css 里带前缀的选择器；IconPlaceholder 换 lucide ChevronRightIcon。vercel/ 卡片版只作对照，没移植

import { useState } from "react"
import { VariantTabs } from "@/lib/variant-tabs"
import { PlanDemo } from "./plan"
import { QueueDemo } from "./queue"
import { TaskDemo } from "./task"
import "./tpq.css"

const VARIANTS = [
  { key: "plan", label: "Plan" },
  { key: "queue", label: "Queue" },
  { key: "task", label: "Task" },
] as const
type Variant = (typeof VARIANTS)[number]["key"]

export default function Demo() {
  const [v, setV] = useState<Variant>("plan")
  return (
    <div className="shadcn-tpq flex w-full flex-col items-center gap-2">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      {v === "plan" ? <PlanDemo /> : v === "queue" ? <QueueDemo /> : <TaskDemo />}
    </div>
  )
}
