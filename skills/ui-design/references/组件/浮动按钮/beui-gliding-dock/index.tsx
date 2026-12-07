// 来源：https://beui.dev/components/motion/dock ｜ 许可证：MIT（starc007/ui-components LICENSE）
// 移植改动：将原作 ease.ts 内联至本目录；保留 Dock / DockItem / DockSeparator 核心结构与 layoutId 滑移胶囊，为浅色模式选中胶囊补轻微描边以增强辨识度。

import { useState } from "react";
import {
  Bell,
  Calendar,
  Folder,
  Home,
  Inbox,
  Search,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/ui/tooltip";
import { Dock, DockItem, DockSeparator } from "./dock";

const SIZE_VARIANTS = [
  { key: "md", label: "标准 (44px)" },
  { key: "sm", label: "紧凑 (36px)" },
  { key: "lg", label: "大号 (52px)" },
] as const;

type SizeKey = (typeof SIZE_VARIANTS)[number]["key"];

const SIZE_MAP: Record<SizeKey, number> = {
  sm: 36,
  md: 44,
  lg: 52,
};

interface NavEntry {
  id: string;
  label: string;
  desc: string;
  icon: LucideIcon;
}

const GROUP_MAIN: NavEntry[] = [
  { id: "home", label: "Home", desc: "Overview & recent activity", icon: Home },
  { id: "inbox", label: "Inbox", desc: "3 unread messages", icon: Inbox },
  { id: "search", label: "Search", desc: "Quick jump across workspace", icon: Search },
  { id: "calendar", label: "Calendar", desc: "2 upcoming events today", icon: Calendar },
];

const GROUP_WORK: NavEntry[] = [
  { id: "files", label: "Files", desc: "Shared folders & assets", icon: Folder },
  { id: "alerts", label: "Notifications", desc: "All caught up", icon: Bell },
];

const GROUP_SYS: NavEntry[] = [
  { id: "settings", label: "Settings", desc: "Workspace preferences", icon: Settings },
];

const ALL_ENTRIES = [...GROUP_MAIN, ...GROUP_WORK, ...GROUP_SYS];

export default function BeuiGlidingDockDemo() {
  const [sizeKey, setSizeKey] = useState<SizeKey>("md");
  const [activeId, setActiveId] = useState<string>("home");

  const activeEntry =
    ALL_ENTRIES.find((item) => item.id === activeId) ?? ALL_ENTRIES[0];
  const ActiveIcon = activeEntry.icon;
  const iconSizeClass =
    sizeKey === "sm" ? "size-4" : sizeKey === "lg" ? "size-6" : "size-5";

  const renderGroup = (group: NavEntry[]) =>
    group.map((item) => {
      const Icon = item.icon;
      const isActive = item.id === activeId;
      return (
        <Tooltip key={item.id}>
          <TooltipTrigger asChild>
            <DockItem
              active={isActive}
              aria-label={item.label}
              onClick={() => setActiveId(item.id)}
              className={
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              <Icon className={iconSizeClass} strokeWidth={1.8} />
            </DockItem>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={8}>
            {item.label}
          </TooltipContent>
        </Tooltip>
      );
    });

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs
          items={SIZE_VARIANTS}
          value={sizeKey}
          onChange={setSizeKey}
          ariaLabel="图标尺寸"
        />
        <span className="text-xs text-muted-foreground">
          等宽不放大 · 分组分隔 · layoutId 弹簧滑移
        </span>
      </div>

      <div className="relative flex h-[280px] w-full flex-col items-center justify-between overflow-hidden rounded-xl border bg-background px-4 pt-8 pb-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-10 items-center justify-center rounded-xl border bg-muted/60 text-foreground">
            <ActiveIcon className="size-5" strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              {activeEntry.label}
            </p>
            <p className="text-xs text-muted-foreground">{activeEntry.desc}</p>
          </div>
        </div>

        <Dock size={SIZE_MAP[sizeKey]}>
          {renderGroup(GROUP_MAIN)}
          <DockSeparator />
          {renderGroup(GROUP_WORK)}
          <DockSeparator />
          {renderGroup(GROUP_SYS)}
        </Dock>
      </div>
    </div>
  );
}
