// 来源：https://uipkge.dev/react/blocks/enterprise-workspace-switcher/ | 许可证：MIT（uday-a/uipkge-registry）
// 移植说明：改用宿主 @/ui/* 组件并在目录内补齐 RadioGroup 原语；将原作自定义语义色 bg-info / bg-success 映射为 Tailwind sky / emerald 色阶以兼容宿主主题，保留完整组织切换与新建弹窗表单闭环。

import { useState } from 'react'
import { EnterpriseWorkspaceSwitcher } from './enterprise-workspace-switcher'

const ACTION_LABELS: Record<'settings' | 'billing' | 'invite' | 'logout', string> = {
  settings: 'Organization Settings & Billing',
  billing: 'Billing',
  invite: 'Invite Team Members',
  logout: 'Log out',
}

export default function UipkgeEnterpriseWorkspaceSwitcherDemo() {
  const [log, setLog] = useState<string>('点击卡片切换组织，或选择 Create New Workspace 体验新建弹窗')

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="w-full max-w-[340px]">
        <EnterpriseWorkspaceSwitcher
          onChange={(ws) => setLog(`当前组织：${ws.name}（${ws.plan} · ${ws.regionCode}）`)}
          onCreate={(ws) => setLog(`已新建并切换组织：${ws.name}（uipkge.dev/${ws.slug}）`)}
          onAction={(key) => setLog(`触发操作：${ACTION_LABELS[key]}`)}
        />
      </div>

      <p className="text-center text-xs text-muted-foreground">{log}</p>
    </div>
  )
}
