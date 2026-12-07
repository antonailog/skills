// 来源：https://beui.dev/components/blocks/expandable-tabs （starc007/ui-components，MIT License）
// 移植说明：完整保留 beUI ExpandableTabs 与 ease/i18n；将隐藏文字测量容器从 fixed 改为卡片内 absolute，补充方向键漫游导航，并在固定高度底部对齐容器内演示展开/收起两种状态。

import { useState } from "react";
import { Bell, Bookmark, Inbox, Settings } from "lucide-react";
import { ExpandableTabs, type ExpandableTabsItem } from "./expandable-tabs";

const ITEMS: ExpandableTabsItem[] = [
  {
    id: "inbox",
    label: "Inbox",
    icon: <Inbox className="size-4" />,
    content: (
      <div className="w-[310px] space-y-1.5 p-2">
        <div className="flex items-center justify-between px-1 pb-1 text-xs font-medium text-muted-foreground">
          <span>Unread messages</span>
          <span className="rounded-full bg-foreground/10 px-1.5 py-0.5 text-[11px] text-foreground">
            3
          </span>
        </div>
        {[
          { from: "Maya Okafor", msg: "Design review notes are ready", time: "2m" },
          { from: "Jonas Berg", msg: "Merged PR #142 into main", time: "19m" },
          { from: "Lena Park", msg: "Can we check the staging build?", time: "1h" },
        ].map((row) => (
          <div
            key={row.from}
            className="flex items-center justify-between gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-muted/60"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">{row.from}</p>
              <p className="truncate text-xs text-muted-foreground">{row.msg}</p>
            </div>
            <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
              {row.time}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "alerts",
    label: "Alerts",
    icon: <Bell className="size-4" />,
    content: (
      <div className="w-[310px] space-y-1.5 p-2">
        <div className="px-1 pb-1 text-xs font-medium text-muted-foreground">Recent activity</div>
        {[
          { title: "Production deploy succeeded", meta: "v2.14.0 · 4m ago", dot: "bg-emerald-500" },
          { title: "Preview environment ready", meta: "feat/tabs-polish · 22m ago", dot: "bg-sky-500" },
          { title: "Usage reached 80% quota", meta: "Edge requests · 2h ago", dot: "bg-amber-500" },
        ].map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-muted/60"
          >
            <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${item.dot}`} />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">{item.title}</p>
              <p className="truncate text-[11px] text-muted-foreground">{item.meta}</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "saved",
    label: "Saved",
    icon: <Bookmark className="size-4" />,
    content: (
      <div className="w-[310px] space-y-1.5 p-2">
        <div className="px-1 pb-1 text-xs font-medium text-muted-foreground">Pinned items</div>
        {[
          { name: "Motion spring presets", tag: "Tokens" },
          { name: "Q4 release checklist", tag: "Docs" },
          { name: "Accessibility keyboard spec", tag: "ARIA" },
        ].map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-colors hover:bg-muted/60"
          >
            <span className="truncate text-xs font-medium text-foreground">{item.name}</span>
            <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
              {item.tag}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    icon: <Settings className="size-4" />,
    content: (
      <div className="w-[310px] space-y-1.5 p-2">
        <div className="px-1 pb-1 text-xs font-medium text-muted-foreground">Quick preferences</div>
        {[
          { label: "Compact density", value: "On" },
          { label: "Desktop notifications", value: "Mentions" },
          { label: "Keyboard shortcuts", value: "Enabled" },
        ].map((pref) => (
          <div
            key={pref.label}
            className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs"
          >
            <span className="text-foreground">{pref.label}</span>
            <span className="font-medium text-muted-foreground">{pref.value}</span>
          </div>
        ))}
      </div>
    ),
  },
];

export default function BeuiExpandableTabsDemo() {
  const [active, setActive] = useState<string | null>("inbox");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex h-[270px] w-full items-end justify-center pb-1">
        <ExpandableTabs items={ITEMS} value={active} onValueChange={setActive} />
      </div>
      <p className="text-xs text-muted-foreground">
        {active ? "再次点击当前图标或点击空白处可收起为纯图标条" : "点击任意图标展开文字标签与上方内容面板"}
      </p>
    </div>
  );
}
