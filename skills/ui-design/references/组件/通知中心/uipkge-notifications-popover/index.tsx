// 来源：https://uipkge.dev/blocks/notifications-popover | 许可证：MIT（uday-a/uipkge-registry LICENSE）
// 移植说明：改用仓库内 @/ui/button、@/ui/badge 及非模态 Radix Popover（portal 到 Demo 容器内、禁用自动抢焦点）；样式抽离至 uipkge-notifications-popover.css 并加前缀防冲突；补齐原作依赖的 success/info/chart-3/warning 语义色变量（支持深浅色）；底部 View all 阻止 # 锚点跳页；外层提供重置与清空空态测试按钮。

import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import {
  Archive,
  Bell,
  BellOff,
  Calendar,
  CreditCard,
  FileText,
  GraduationCap,
  RotateCcw,
  Target,
  UserPlus,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { cn } from "@/lib/utils";
import "./uipkge-notifications-popover.css";

type NotificationCategory =
  | "hr"
  | "payroll"
  | "timeoff"
  | "performance"
  | "training"
  | "system";

interface Notification {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actor?: string;
}

const categoryConfig: Record<
  NotificationCategory,
  { icon: LucideIcon; accent: string; bg: string }
> = {
  hr: {
    icon: UserPlus,
    accent: "bg-(--uipkge-notifications-popover-success)",
    bg: "bg-(--uipkge-notifications-popover-success-bg) text-(--uipkge-notifications-popover-success)",
  },
  payroll: {
    icon: CreditCard,
    accent: "bg-(--uipkge-notifications-popover-info)",
    bg: "bg-(--uipkge-notifications-popover-info-bg) text-(--uipkge-notifications-popover-info)",
  },
  timeoff: {
    icon: Calendar,
    accent: "bg-(--uipkge-notifications-popover-chart-3)",
    bg: "bg-(--uipkge-notifications-popover-chart-3-bg) text-(--uipkge-notifications-popover-chart-3)",
  },
  performance: {
    icon: Target,
    accent: "bg-(--uipkge-notifications-popover-warning)",
    bg: "bg-(--uipkge-notifications-popover-warning-bg) text-(--uipkge-notifications-popover-warning)",
  },
  training: {
    icon: GraduationCap,
    accent: "bg-primary",
    bg: "bg-primary/10 text-primary",
  },
  system: {
    icon: FileText,
    accent: "bg-muted-foreground",
    bg: "bg-muted text-muted-foreground",
  },
};

function createInitialNotifications(baseNow: Date): Notification[] {
  return [
    {
      id: "1",
      title: "Time off approved",
      body: "Your annual leave request for Mar 15-18 has been approved by Sarah Connor.",
      category: "timeoff",
      timestamp: new Date(baseNow.getTime() - 12 * 60 * 1000),
      read: false,
      actor: "Sarah Connor",
    },
    {
      id: "2",
      title: "New employee onboarded",
      body: "Marcus Rivera has joined the Engineering team as Senior Developer.",
      category: "hr",
      timestamp: new Date(baseNow.getTime() - 45 * 60 * 1000),
      read: false,
      actor: "Marcus Rivera",
    },
    {
      id: "3",
      title: "Performance review due",
      body: "Annual performance review for 3 direct reports is due by end of this week.",
      category: "performance",
      timestamp: new Date(baseNow.getTime() - 2 * 60 * 60 * 1000),
      read: false,
    },
    {
      id: "4",
      title: "Payroll processed",
      body: "March 2026 payroll has been processed successfully. 103 employees paid.",
      category: "payroll",
      timestamp: new Date(baseNow.getTime() - 5 * 60 * 60 * 1000),
      read: true,
    },
    {
      id: "5",
      title: "Training enrollment open",
      body: 'New course available: "Leadership Fundamentals Q2". Enroll before Mar 20.',
      category: "training",
      timestamp: new Date(baseNow.getTime() - 8 * 60 * 60 * 1000),
      read: true,
    },
    {
      id: "6",
      title: "Document requires signature",
      body: "Updated Employee Handbook 2026 needs your acknowledgement.",
      category: "system",
      timestamp: new Date(baseNow.getTime() - 26 * 60 * 60 * 1000),
      read: true,
      actionUrl: "/documents",
    },
    {
      id: "7",
      title: "Time off request pending",
      body: "Alice Johnson requested sick leave for Mar 12. Awaiting your approval.",
      category: "timeoff",
      timestamp: new Date(baseNow.getTime() - 28 * 60 * 60 * 1000),
      read: true,
      actor: "Alice Johnson",
    },
    {
      id: "8",
      title: "Benefits enrollment closing",
      body: "Open enrollment period ends Mar 31. 12 employees haven't enrolled yet.",
      category: "hr",
      timestamp: new Date(baseNow.getTime() - 48 * 60 * 60 * 1000),
      read: true,
    },
  ];
}

function formatTime(date: Date, baseNow: Date): string {
  const diffMs = baseNow.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays === 1) return "Yesterday";
  return `${diffDays}d ago`;
}

export interface NotificationsPopoverProps {
  /** Custom trigger. Receives the live unread count. */
  trigger?: (ctx: { unreadCount: number }) => React.ReactNode;
  portalContainer?: HTMLElement | null;
  defaultOpen?: boolean;
  initialItems?: Notification[];
}

export function NotificationsPopover({
  trigger,
  portalContainer,
  defaultOpen = false,
  initialItems,
}: NotificationsPopoverProps) {
  const baseNow = React.useMemo(() => new Date(), []);
  const todayStart = React.useMemo(
    () => new Date(baseNow.getFullYear(), baseNow.getMonth(), baseNow.getDate()),
    [baseNow],
  );

  const [notifications, setNotifications] = React.useState<Notification[]>(
    () => initialItems ?? createInitialNotifications(baseNow),
  );
  const [activeFilter, setActiveFilter] = React.useState<"all" | "unread">("all");
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  const unreadCount = React.useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const filteredNotifications = React.useMemo(() => {
    if (activeFilter === "unread") {
      return notifications.filter((n) => !n.read);
    }
    return notifications;
  }, [notifications, activeFilter]);

  const groupedNotifications = React.useMemo(() => {
    const today = filteredNotifications.filter((n) => n.timestamp >= todayStart);
    const earlier = filteredNotifications.filter((n) => n.timestamp < todayStart);
    return { today, earlier };
  }, [filteredNotifications, todayStart]);

  function markAsRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function dismissNotification(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  function renderItem(n: Notification, animationDelay: number) {
    const Icon = categoryConfig[n.category].icon;
    return (
      <div
        data-slot="notifications-popover"
        key={n.id}
        className="uipkge-notifications-popover-item group relative"
        style={{ animationDelay: `${animationDelay}ms` }}
        onClick={() => markAsRead(n.id)}
      >
        <div
          className={cn(
            "absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full transition-opacity",
            !n.read ? categoryConfig[n.category].accent : "opacity-0",
          )}
        />

        <div className="flex gap-3 px-4 py-3">
          <div
            className={cn(
              "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
              categoryConfig[n.category].bg,
            )}
          >
            <Icon className="size-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p
                className={cn(
                  "text-[13px] leading-snug",
                  !n.read ? "font-semibold" : "font-medium",
                )}
              >
                {n.title}
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="text-muted-foreground text-xs whitespace-nowrap tabular-nums">
                  {formatTime(n.timestamp, baseNow)}
                </span>
                {!n.read ? <span className="bg-primary size-1.5 shrink-0 rounded-full" /> : null}
              </div>
            </div>
            <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs leading-relaxed">
              {n.body}
            </p>
          </div>

          <button
            type="button"
            className="text-muted-foreground hover:text-foreground mt-0.5 shrink-0 cursor-pointer opacity-0 transition-opacity group-hover:opacity-100"
            title="Dismiss"
            aria-label={`Dismiss ${n.title}`}
            onClick={(e) => {
              e.stopPropagation();
              dismissNotification(n.id);
            }}
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <PopoverPrimitive.Root modal={false} open={isOpen} onOpenChange={setIsOpen}>
      <PopoverPrimitive.Trigger asChild>
        {trigger ? trigger({ unreadCount }) : <span />}
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
        <PopoverPrimitive.Content
          align="end"
          sideOffset={8}
          avoidCollisions={false}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (portalContainer && !portalContainer.contains(e.target as Node)) {
              e.preventDefault();
            }
          }}
          className="uipkge-notifications-popover-panel z-30 w-[380px] max-w-[calc(100vw-2rem)] origin-(--radix-popover-content-transform-origin) overflow-hidden rounded-lg border bg-popover p-0 text-popover-foreground shadow-xl outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <div className="flex items-center justify-between px-4 pt-4 pb-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-semibold tracking-tight">Notifications</h3>
              {unreadCount > 0 ? (
                <Badge className="bg-primary/15 text-primary hover:bg-primary/15 h-5 rounded-full px-1.5 text-xs font-bold tabular-nums">
                  {unreadCount}
                </Badge>
              ) : null}
            </div>
            {unreadCount > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground -mr-1 h-7 px-2 text-xs"
                onClick={markAllRead}
              >
                Mark all read
              </Button>
            ) : null}
          </div>

          <div className="border-b px-4">
            <div className="flex gap-0">
              <button
                type="button"
                className={cn(
                  "relative cursor-pointer px-3 pb-2.5 text-xs font-medium transition-colors",
                  activeFilter === "all"
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                onClick={() => setActiveFilter("all")}
              >
                All
                {activeFilter === "all" ? (
                  <span className="bg-primary absolute right-0 bottom-0 left-0 h-[2px] rounded-t-full" />
                ) : null}
              </button>
              <button
                type="button"
                className={cn(
                  "relative cursor-pointer px-3 pb-2.5 text-xs font-medium transition-colors",
                  activeFilter === "unread"
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                onClick={() => setActiveFilter("unread")}
              >
                Unread
                {activeFilter === "unread" ? (
                  <span className="bg-primary absolute right-0 bottom-0 left-0 h-[2px] rounded-t-full" />
                ) : null}
              </button>
            </div>
          </div>

          <div className="uipkge-notifications-popover-scroll max-h-[380px] overflow-y-auto">
            {filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <div className="bg-muted mb-3 rounded-full p-3">
                  <BellOff className="text-muted-foreground size-5" />
                </div>
                <p className="text-sm font-medium">All caught up</p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  No {activeFilter === "unread" ? "unread " : ""}notifications
                </p>
              </div>
            ) : (
              <>
                {groupedNotifications.today.length > 0 ? (
                  <>
                    <div className="px-4 pt-3 pb-1">
                      <span className="text-muted-foreground text-xs font-semibold tracking-widest uppercase">
                        Today
                      </span>
                    </div>
                    {groupedNotifications.today.map((n, index) => renderItem(n, index * 30))}
                  </>
                ) : null}

                {groupedNotifications.earlier.length > 0 ? (
                  <>
                    <div className="px-4 pt-3 pb-1">
                      <span className="text-muted-foreground text-xs font-semibold tracking-widest uppercase">
                        Earlier
                      </span>
                    </div>
                    {groupedNotifications.earlier.map((n, index) =>
                      renderItem(n, (groupedNotifications.today.length + index) * 30),
                    )}
                  </>
                ) : null}
              </>
            )}
          </div>

          <div className="border-t px-4 py-2.5">
            <a
              href="#view-all"
              className="text-muted-foreground hover:text-foreground flex items-center justify-center gap-1.5 text-xs transition-colors"
              onClick={(e) => {
                e.preventDefault();
                setIsOpen(false);
              }}
            >
              <Archive className="size-3" />
              View all notifications
            </a>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export default function UipkgeNotificationsPopoverDemo() {
  const [portalContainer, setPortalContainer] = React.useState<HTMLDivElement | null>(null);
  const [resetKey, setResetKey] = React.useState(0);

  return (
    <div
      ref={setPortalContainer}
      className="uipkge-notifications-popover-scope relative flex min-h-[590px] w-full flex-col rounded-xl border bg-background"
    >
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">HR Workspace Header</span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            onClick={() => setResetKey((k) => k + 1)}
          >
            <RotateCcw className="size-3" />
            重置列表
          </Button>
        </div>

        <NotificationsPopover
          key={resetKey}
          defaultOpen
          portalContainer={portalContainer}
          trigger={({ unreadCount }) => (
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="relative"
              aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
            >
              <Bell className="size-4" />
              {unreadCount > 0 ? (
                <span className="bg-primary text-primary-foreground absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums">
                  {unreadCount}
                </span>
              ) : null}
            </Button>
          )}
        />
      </div>
    </div>
  );
}
