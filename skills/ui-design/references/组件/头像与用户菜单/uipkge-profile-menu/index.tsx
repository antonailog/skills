// 来源：https://uipkge.dev/react/blocks/profile-menu/ | 许可证：MIT（uday-a/uipkge-registry）
// 移植说明：改用宿主 @/ui/avatar 与 @/ui/dropdown-menu，设置 DropdownMenu modal={false} 避免候选页滚动锁死，并提供默认头像按钮与自定义插槽两种触发器变体。

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/avatar'
import { VariantTabs } from '@/lib/variant-tabs'
import { ProfileMenu, type ProfileMenuKey } from './profile-menu'

const VARIANTS = [
  { key: 'default', label: '默认头像触发器' },
  { key: 'custom', label: '自定义插槽触发器' },
] as const

type VariantKey = (typeof VARIANTS)[number]['key']

const ACTION_LABELS: Record<ProfileMenuKey, string> = {
  upgrade: 'Upgrade to Pro',
  account: 'Account',
  billing: 'Billing',
  notifications: 'Notifications',
  settings: 'Settings',
  logout: 'Log out',
}

export default function UipkgeProfileMenuDemo() {
  const [variant, setVariant] = useState<VariantKey>('default')
  const [lastAction, setLastAction] = useState<string>('点击右上角头像展开用户菜单')

  const handleSelect = (key: ProfileMenuKey) => {
    setLastAction(`已触发操作：${ACTION_LABELS[key]}`)
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />

      <div className="w-full max-w-[440px] rounded-xl border border-border bg-card shadow-xs">
        <div className="flex items-center justify-between border-b border-border/80 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-primary/80" />
            <span className="text-sm font-semibold tracking-tight text-foreground">Workspace</span>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              Dashboard
            </span>
          </div>

          {variant === 'default' ? (
            <ProfileMenu onSelect={handleSelect} />
          ) : (
            <ProfileMenu
              user={{ name: 'Alex Morgan', email: 'alex@example.com', avatar: '' }}
              onSelect={handleSelect}
              trigger={({ user, initials }) => (
                <button
                  type="button"
                  className="hover:bg-accent focus-visible:ring-ring flex items-center gap-2 rounded-lg border border-border/80 bg-background px-2 py-1 text-left transition-colors focus-visible:ring-1 focus-visible:outline-none"
                  aria-label="Open profile menu"
                >
                  <Avatar className="size-6">
                    {user.avatar ? <AvatarImage src={user.avatar} alt={user.name} /> : null}
                    <AvatarFallback className="bg-primary/10 text-primary text-[11px] font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-medium text-foreground">{user.name}</span>
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </button>
              )}
            />
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-3 text-xs text-muted-foreground">
          <span>{lastAction}</span>
          <span className="font-mono text-[11px] opacity-70">align=&quot;end&quot;</span>
        </div>
      </div>
    </div>
  )
}
