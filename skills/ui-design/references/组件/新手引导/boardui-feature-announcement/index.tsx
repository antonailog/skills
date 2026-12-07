// 来源: https://www.boardui.com/zh-hans/components/announcement (announcement.json) | 许可证: MIT (BoardUI/boardui)
// 移植说明: 将 BoardUI 内部 Button / CloseButton / cx 替换为项目标准 cn 与等价样式按钮，完整保留 236px 侧栏底槽比例、@remixicon/react 图标与 motion/react 模糊缩放退场/入场动效。

import { useState } from "react";
import {
  RiBarChartBoxLine,
  RiFolder3Line,
  RiHome5Line,
  RiSettings3Line,
  RiSparklingFill,
} from "@remixicon/react";
import { RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { Announcement } from "./announcement";

const TABS = [
  { key: "sidebar", label: "侧栏落位" },
  { key: "variations", label: "卡片变体" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const NAV_ITEMS = [
  { label: "Dashboard", icon: RiHome5Line, active: true },
  { label: "Projects", icon: RiFolder3Line, active: false },
  { label: "Analytics", icon: RiBarChartBoxLine, active: false },
  { label: "Settings", icon: RiSettings3Line, active: false },
];

export default function BoarduiFeatureAnnouncementDemo() {
  const [tab, setTab] = useState<TabKey>("sidebar");
  const [sidebarCardKey, setSidebarCardKey] = useState(0);
  const [sidebarClosed, setSidebarClosed] = useState(false);
  const [useIntro, setUseIntro] = useState(false);
  const [actionLog, setActionLog] = useState<string | null>(null);

  const [variationsKey, setVariationsKey] = useState(0);
  const [dismissedCount, setDismissedCount] = useState(0);

  const replaySidebarCard = () => {
    setSidebarClosed(false);
    setUseIntro(true);
    setSidebarCardKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <VariantTabs items={TABS} value={tab} onChange={setTab} />

      {tab === "sidebar" ? (
        <div className="flex h-[390px] w-full overflow-hidden rounded-xl border bg-background shadow-xs">
          {/* 260px Sidebar housing the 236px Announcement card in its footer */}
          <aside className="flex w-[260px] shrink-0 flex-col justify-between border-r bg-muted/30 p-3">
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-2 py-1">
                <span className="flex size-6 items-center justify-center rounded-md bg-foreground text-xs font-bold text-background">
                  B
                </span>
                <span className="text-sm font-semibold tracking-tight">
                  Board Studio
                </span>
              </div>

              <nav className="space-y-0.5">
                {NAV_ITEMS.map((item) => {
                  const NavIcon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium",
                        item.active
                          ? "bg-background text-foreground shadow-2xs border border-border/60"
                          : "text-muted-foreground",
                      )}
                    >
                      <NavIcon className="size-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="w-[236px] max-w-full">
              {sidebarClosed ? (
                <button
                  type="button"
                  onClick={replaySidebarCard}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-background/60 px-3 py-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                  重新播放入场动效
                </button>
              ) : (
                <Announcement
                  key={sidebarCardKey}
                  title="Setting up your account"
                  description="Take the tour and learn how to use our product."
                  actionLabel="Take the tour"
                  dismissible
                  introDelay={useIntro ? 0.05 : undefined}
                  onAction={() =>
                    setActionLog("已触发「Take the tour」产品引导回调")
                  }
                  onClose={() => setSidebarClosed(true)}
                />
              )}
            </div>
          </aside>

          {/* Minimal right-side main canvas */}
          <div className="flex flex-1 flex-col justify-between p-5 min-w-0">
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-foreground">
                侧栏底槽功能发现卡
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                严格按 236px 侧栏宽度比例设计。点击右上角 × 可体验模糊缩小的平滑退场动画。
              </p>
            </div>

            <div className="space-y-2.5">
              {actionLog && (
                <div className="rounded-lg border bg-muted/40 px-3 py-2 text-xs text-foreground">
                  {actionLog}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={replaySidebarCard}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <RotateCcw className="size-3.5" />
                  重播模糊入场
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full space-y-3">
          <div
            key={variationsKey}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <Announcement
              title="Setting up your account"
              description="Take the tour and learn how to use our product."
              actionLabel="Take the tour"
              dismissible
              onAction={() => setActionLog("Clicked: Take the tour")}
              onClose={() => setDismissedCount((c) => c + 1)}
            />
            <Announcement
              icon={RiSparklingFill}
              title="What's new in v2"
              description="Charts, command menu, and a brand-new data table."
              actionLabel="See the changelog"
              dismissible
              onAction={() => setActionLog("Clicked: See the changelog")}
              onClose={() => setDismissedCount((c) => c + 1)}
            />
            <Announcement
              title="You're all set"
              description="Your workspace is ready to go."
              dismissible
              onClose={() => setDismissedCount((c) => c + 1)}
            />
            <Announcement
              title="2 seats left on your plan"
              actionLabel="Upgrade"
              onAction={() => setActionLog("Clicked: Upgrade")}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground min-h-6">
            <span>{actionLog ?? "点击卡片按钮或右上角 × 体验退场动画"}</span>
            {dismissedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setDismissedCount(0);
                  setVariationsKey((k) => k + 1);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-foreground hover:bg-muted"
              >
                <RotateCcw className="size-3" />
                恢复全部卡片
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
