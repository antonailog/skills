// 来源：https://reui.io/components/dropdown-menu | 许可证：MIT（keenthemes/reui）
// 移植说明：完整保留原作三枚品牌 SVG 与下拉结构；将 Base UI 的 DropdownMenuTrigger render 改为宿主 Radix 的 asChild，IconPlaceholder 替换为 lucide-react，并补齐触发器在深色模式与头像工作区下的图标渲染及 Create/Manage 交互反馈。

import { useState } from "react"
import {
  DEFAULT_REUI_WORKSPACES,
  ReuiWorkspaceSwitcher,
  type Workspace,
} from "./workspace-switcher"

const EXTRA_WORKSPACES: Workspace[] = [
  { id: "4", name: "Design Ops", plan: "Pro" },
  { id: "5", name: "Research Lab", plan: "Enterprise" },
]

export default function ReuiWorkspaceSwitcherDemo() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>(DEFAULT_REUI_WORKSPACES)
  const [activeId, setActiveId] = useState<string>(DEFAULT_REUI_WORKSPACES[1].id)
  const [feedback, setFeedback] = useState<string>(
    "点击按钮切换工作区，或点击 Create Workspace 新建示例团队"
  )

  const handleCreate = () => {
    const next = EXTRA_WORKSPACES.find(
      (candidate) => !workspaces.some((w) => w.id === candidate.id)
    )
    if (next) {
      setWorkspaces((prev) => [...prev, next])
      setActiveId(next.id)
      setFeedback(`已创建并切换至：${next.name}（${next.plan}）`)
    } else {
      const idx = workspaces.length + 1
      const custom: Workspace = {
        id: `custom-${idx}`,
        name: `Team ${idx}`,
        plan: "Team",
      }
      setWorkspaces((prev) => [...prev, custom])
      setActiveId(custom.id)
      setFeedback(`已创建并切换至：${custom.name}（${custom.plan}）`)
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ReuiWorkspaceSwitcher
        workspaces={workspaces}
        activeWorkspaceId={activeId}
        onSelectWorkspace={(ws) => {
          setActiveId(ws.id)
          setFeedback(`已切换工作区：${ws.name}（${ws.plan}）`)
        }}
        onCreateWorkspace={handleCreate}
        onManageWorkspaces={() =>
          setFeedback(`正在管理 ${workspaces.length} 个工作区`)
        }
      />

      <p className="text-center text-xs text-muted-foreground">{feedback}</p>
    </div>
  )
}
