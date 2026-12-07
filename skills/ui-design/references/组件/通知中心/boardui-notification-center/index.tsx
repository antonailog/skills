// 来源: https://www.boardui.com/zh-hans/components/notification-center | 许可证: MIT (BoardUI/boardui)
// 移植说明: 移除 BoardUI 专属 useTemplateCopy/useDirection 包装，将 BoardUI 设计变量映射至当前项目 shadcn/Tailwind 语义色；保留 react-aria-components 滑动 SegmentedControl（All/Mentions/System）、分组卡片、状态图标圆环、头像、未读蓝点与声明式行内操作按钮，并用 VariantTabs 补充默认/空态切换与操作反馈。

import type { ComponentType, HTMLAttributes, Ref } from "react";
import { useMemo, useState } from "react";
import {
  RiCheckboxCircleFill,
  RiErrorWarningFill,
  RiInformationFill,
  RiNotification3Fill,
  RiNotificationOffLine,
  RiRefreshLine,
} from "@remixicon/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import { SegmentedControl, SegmentedControlItem } from "./segmented-control";

export type NotificationCenterTab = "all" | "mentions" | "system";
export type NotificationCenterCategory = Exclude<NotificationCenterTab, "all"> | "activity";
export type NotificationCenterStatus = "neutral" | "information" | "success" | "error";

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export type NotificationCenterAction = {
  id: string;
  label: string;
  variant?: "primary" | "secondary" | "ghost";
};

export type NotificationCenterItem = {
  id: string;
  category: NotificationCenterCategory;
  group: string;
  title: string;
  description: string;
  timestamp: string;
  unread?: boolean;
  status?: NotificationCenterStatus;
  icon?: IconComponent;
  avatar?: {
    src?: string;
    alt?: string;
    initials: string;
    color?: string;
  };
  actions?: NotificationCenterAction[];
};

export interface NotificationCenterProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  notifications: NotificationCenterItem[];
  defaultTab?: NotificationCenterTab;
  tab?: NotificationCenterTab;
  onTabChange?: (tab: NotificationCenterTab) => void;
  onAction?: (notificationId: string, actionId: string) => void;
  title?: string;
  emptyMessage?: string;
  ref?: Ref<HTMLDivElement>;
}

const STATUS_ICON: Record<NotificationCenterStatus, IconComponent> = {
  neutral: RiNotification3Fill,
  information: RiInformationFill,
  success: RiCheckboxCircleFill,
  error: RiErrorWarningFill,
};

const STATUS_STYLES: Record<NotificationCenterStatus, string> = {
  neutral: "bg-muted text-muted-foreground",
  information: "bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
  success: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
  error: "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400",
};

const TABS: { id: NotificationCenterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "mentions", label: "Mentions" },
  { id: "system", label: "System" },
];

function NotificationVisual({ item }: { item: NotificationCenterItem }) {
  if (item.avatar) {
    return (
      <Avatar size="lg" className="size-10 shrink-0">
        {item.avatar.src && <AvatarImage src={item.avatar.src} alt={item.avatar.alt ?? ""} />}
        <AvatarFallback
          className={cn(
            "text-xs font-semibold",
            item.avatar.color ?? "bg-primary/10 text-primary",
          )}
        >
          {item.avatar.initials}
        </AvatarFallback>
      </Avatar>
    );
  }

  const status = item.status ?? "neutral";
  const Icon = item.icon ?? STATUS_ICON[status];

  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full",
        STATUS_STYLES[status],
      )}
    >
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

function TabLabel({ label, count }: { label: string; count: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {label}
      <span className="inline-flex min-w-5 items-center justify-center rounded-sm bg-foreground/[0.07] px-1 py-px text-[11px] font-medium text-muted-foreground tabular-nums">
        {count}
      </span>
    </span>
  );
}

export function NotificationCenter({
  notifications,
  defaultTab = "all",
  tab,
  onTabChange,
  onAction,
  title = "Notifications",
  emptyMessage = "You’re all caught up.",
  className,
  ref,
  ...props
}: NotificationCenterProps) {
  const [internalTab, setInternalTab] = useState<NotificationCenterTab>(defaultTab);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [actionLog, setActionLog] = useState<Record<string, string>>({});
  const activeTab = tab ?? internalTab;

  const setTab = (nextTab: NotificationCenterTab) => {
    if (tab === undefined) setInternalTab(nextTab);
    onTabChange?.(nextTab);
  };

  const isUnread = (item: NotificationCenterItem) => item.unread === true && !readIds.has(item.id);
  const unreadCount = notifications.filter(isUnread).length;

  const tabCounts = useMemo(
    () => ({
      all: notifications.length,
      mentions: notifications.filter((item) => item.category === "mentions").length,
      system: notifications.filter((item) => item.category === "system").length,
    }),
    [notifications],
  );

  const visibleNotifications = useMemo(
    () =>
      activeTab === "all"
        ? notifications
        : notifications.filter((item) => item.category === activeTab),
    [activeTab, notifications],
  );

  const markAllRead = () => {
    setReadIds(new Set(notifications.filter((item) => item.unread).map((item) => item.id)));
  };

  const resetState = () => {
    setReadIds(new Set());
    setActionLog({});
  };

  const hasChanges = readIds.size > 0 || Object.keys(actionLog).length > 0;

  return (
    <section
      ref={ref}
      aria-label={title}
      className={cn(
        "flex w-full max-w-[430px] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-lg",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-3 p-4 pb-1.5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-base font-medium tracking-tight text-foreground">{title}</h2>
            <p className="text-xs text-muted-foreground tabular-nums">
              {unreadCount === 0 ? "No unread notifications" : `${unreadCount} unread`}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {hasChanges && (
              <Button
                variant="ghost"
                size="xs"
                onClick={resetState}
                className="text-muted-foreground"
                aria-label="Reset read state"
              >
                <RiRefreshLine className="size-3.5" />
                Reset
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={markAllRead}
              disabled={unreadCount === 0}
            >
              Mark all read
            </Button>
          </div>
        </div>

        <SegmentedControl
          aria-label="Notification category"
          selectedKeys={[activeTab]}
          onSelectionChange={(keys) => {
            const next = [...(keys as Set<string>)][0] as NotificationCenterTab | undefined;
            if (next) setTab(next);
          }}
          className="flex w-full"
        >
          {TABS.map(({ id, label }) => (
            <SegmentedControlItem key={id} id={id} className="flex-1">
              <TabLabel label={label} count={tabCounts[id]} />
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>

      <div className="bg-card p-1.5">
        <div className="overflow-hidden rounded-2xl bg-muted/60 dark:bg-muted/30">
          <div className="max-h-[420px] overflow-y-auto overscroll-contain p-2">
            {visibleNotifications.length === 0 ? (
              <div className="flex min-h-60 flex-col items-center justify-center gap-2 rounded-2xl bg-background px-6 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <RiNotificationOffLine className="size-5" aria-hidden />
                </span>
                <p className="text-sm font-medium text-foreground">{emptyMessage}</p>
                <p className="max-w-64 text-xs text-muted-foreground">
                  New activity will appear here when it arrives.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {visibleNotifications.map((item) => {
                  const unread = isUnread(item);
                  const performed = actionLog[item.id];
                  return (
                    <article
                      key={item.id}
                      onClick={() => {
                        if (unread) {
                          setReadIds((current) => new Set(current).add(item.id));
                        }
                      }}
                      className={cn(
                        "group/item relative flex gap-3 rounded-xl bg-background px-3 py-3 shadow-2xs transition-colors",
                        unread && "cursor-pointer hover:bg-background/90",
                      )}
                    >
                      <NotificationVisual item={item} />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <div className="flex min-w-0 items-start justify-between gap-3">
                          <p className="min-w-0 text-sm font-medium text-foreground">{item.title}</p>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="text-[11px] font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                              {item.timestamp}
                            </span>
                            {unread ? (
                              <span
                                className="size-2 rounded-full bg-blue-500"
                                aria-label="Unread"
                              />
                            ) : null}
                          </div>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                        {item.actions?.length ? (
                          <div
                            className="mt-2 flex flex-wrap items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {performed ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                                <RiCheckboxCircleFill className="size-3.5 text-emerald-500" />
                                {performed}
                              </span>
                            ) : (
                              item.actions.map((action) => (
                                <Button
                                  key={action.id}
                                  size="xs"
                                  className="h-7 rounded-lg px-2.5 text-xs"
                                  variant={
                                    action.variant === "primary"
                                      ? "default"
                                      : action.variant === "ghost"
                                        ? "ghost"
                                        : "secondary"
                                  }
                                  onClick={() => {
                                    setReadIds((current) => new Set(current).add(item.id));
                                    setActionLog((prev) => ({
                                      ...prev,
                                      [item.id]: `Action: ${action.label}`,
                                    }));
                                    onAction?.(item.id, action.id);
                                  }}
                                >
                                  {action.label}
                                </Button>
                              ))
                            )}
                          </div>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const DEMO_NOTIFICATIONS: NotificationCenterItem[] = [
  {
    id: "mention-notes",
    category: "mentions",
    group: "Today",
    title: "Livia mentioned you",
    description: "Can you review the new empty state before we ship?",
    timestamp: "2m",
    unread: true,
    avatar: {
      initials: "LS",
      alt: "Livia Saris",
      color: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    },
    actions: [
      { id: "reply", label: "Reply", variant: "primary" },
      { id: "view", label: "View thread", variant: "secondary" },
    ],
  },
  {
    id: "backup-ready",
    category: "system",
    group: "Today",
    title: "Workspace backup is ready",
    description: "The latest backup finished successfully.",
    timestamp: "18m",
    unread: true,
    status: "success",
  },
  {
    id: "deploy-failed",
    category: "system",
    group: "Earlier this week",
    title: "Preview deployment failed",
    description: "The build stopped while validating routes.",
    timestamp: "Sat",
    unread: true,
    status: "error",
    actions: [
      { id: "retry", label: "Retry", variant: "primary" },
      { id: "logs", label: "View logs", variant: "secondary" },
    ],
  },
  {
    id: "mention-invite",
    category: "mentions",
    group: "Earlier this week",
    title: "Kian requested access",
    description: "Asked to join the Billing & Subscriptions workspace.",
    timestamp: "Fri",
    unread: false,
    avatar: {
      initials: "KM",
      alt: "Kian Mercer",
      color: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    },
    actions: [
      { id: "accept", label: "Accept", variant: "primary" },
      { id: "ignore", label: "Ignore", variant: "secondary" },
    ],
  },
  {
    id: "policy-info",
    category: "activity",
    group: "Earlier this week",
    title: "API rate limit updated",
    description: "Your workspace burst quota was raised to 2,400 req/min.",
    timestamp: "Thu",
    unread: false,
    status: "information",
  },
];

const VARIANTS = [
  { key: "default", label: "通知列表" },
  { key: "empty", label: "空状态" },
] as const;

export default function BoarduiNotificationCenterDemo() {
  const [variant, setVariant] = useState<(typeof VARIANTS)[number]["key"]>("default");

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
      <NotificationCenter
        key={variant}
        notifications={variant === "default" ? DEMO_NOTIFICATIONS : []}
      />
    </div>
  );
}
