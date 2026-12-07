// 来源：https://originui.com/popover (https://github.com/cosscom/ui/blob/main/apps/origin/registry/default/components/comp-383.tsx) | 许可证：MIT（cosscom/ui LICENSE，Copyright (c) 2025 coss.com and Origin UI）
// 移植说明：改用仓库内 @/ui/badge、@/ui/button 及非模态 Radix Popover（portal 到 Demo 容器内并关闭自动聚焦）；原作 /origin/avatar-80-01..06.jpg 本地不存在，改为离线内联 SVG data-URI 头像避免裂图；外层增加重置与 99+ 徽章截断测试切换。

import { BellIcon, RotateCcwIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

function makeAvatarDataUri(initials: string, bg: string, accent: string, fg: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="12" fill="${bg}"/><circle cx="40" cy="31" r="14" fill="${accent}" opacity="0.28"/><path d="M16 74c3-16 14-24 24-24s21 8 24 24" fill="${accent}" opacity="0.22"/><text x="40" y="46" text-anchor="middle" font-family="ui-sans-serif,system-ui,sans-serif" font-size="24" font-weight="600" fill="${fg}">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const initialNotifications = [
  {
    action: "requested review on",
    id: 1,
    image: makeAvatarDataUri("CT", "#dbeafe", "#2563eb", "#1e3a8a"),
    target: "PR #42: Feature implementation",
    timestamp: "15 minutes ago",
    unread: true,
    user: "Chris Tompson",
  },
  {
    action: "shared",
    id: 2,
    image: makeAvatarDataUri("ED", "#fce7f3", "#db2777", "#831843"),
    target: "New component library",
    timestamp: "45 minutes ago",
    unread: true,
    user: "Emma Davis",
  },
  {
    action: "assigned you to",
    id: 3,
    image: makeAvatarDataUri("JW", "#dcfce7", "#16a34a", "#14532d"),
    target: "API integration task",
    timestamp: "4 hours ago",
    unread: false,
    user: "James Wilson",
  },
  {
    action: "replied to your comment in",
    id: 4,
    image: makeAvatarDataUri("AM", "#fef3c7", "#d97706", "#78350f"),
    target: "Authentication flow",
    timestamp: "12 hours ago",
    unread: false,
    user: "Alex Morgan",
  },
  {
    action: "commented on",
    id: 5,
    image: makeAvatarDataUri("SC", "#ede9fe", "#7c3aed", "#4c1d95"),
    target: "Dashboard redesign",
    timestamp: "2 days ago",
    unread: false,
    user: "Sarah Chen",
  },
  {
    action: "mentioned you in",
    id: 6,
    image: makeAvatarDataUri("MD", "#e0f2fe", "#0284c7", "#0c4a6e"),
    target: "coss.com open graph image",
    timestamp: "2 weeks ago",
    unread: false,
    user: "Miky Derya",
  },
];

function Dot({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      height="6"
      viewBox="0 0 6 6"
      width="6"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="3" cy="3" r="3" />
    </svg>
  );
}

export default function OriginNotificationPopoverDemo() {
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [extraUnread, setExtraUnread] = useState(0);
  const [open, setOpen] = useState(true);

  const unreadCount = notifications.filter((n) => n.unread).length + extraUnread;

  const handleMarkAllAsRead = () => {
    setNotifications(
      notifications.map((notification) => ({
        ...notification,
        unread: false,
      })),
    );
    setExtraUnread(0);
  };

  const handleNotificationClick = (id: number) => {
    setNotifications(
      notifications.map((notification) =>
        notification.id === id ? { ...notification, unread: false } : notification,
      ),
    );
  };

  const handleReset = () => {
    setNotifications(initialNotifications);
    setExtraUnread(0);
    setOpen(true);
  };

  return (
    <div
      ref={setPortalContainer}
      className="relative flex min-h-[600px] w-full flex-col rounded-xl border bg-background"
    >
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div ref={controlsRef} className="flex items-center gap-2">
          <Button
            type="button"
            variant={extraUnread > 0 ? "secondary" : "outline"}
            size="xs"
            onClick={() => setExtraUnread((n) => (n > 0 ? 0 : 120))}
          >
            {extraUnread > 0 ? "99+ 截断：开" : "测试 99+ 角标"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            onClick={handleReset}
          >
            <RotateCcwIcon className="size-3" />
            重置
          </Button>
        </div>

        <PopoverPrimitive.Root modal={false} open={open} onOpenChange={setOpen}>
          <PopoverPrimitive.Trigger asChild>
            <Button
              aria-label="Open notifications"
              className="relative cursor-pointer"
              size="icon"
              variant="outline"
            >
              <BellIcon aria-hidden="true" size={16} />
              {unreadCount > 0 && (
                <Badge className="absolute -top-2 left-full min-w-5 -translate-x-1/2 px-1">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Badge>
              )}
            </Button>
          </PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
            <PopoverPrimitive.Content
              align="end"
              sideOffset={8}
              avoidCollisions={false}
              onOpenAutoFocus={(e) => e.preventDefault()}
              onCloseAutoFocus={(e) => e.preventDefault()}
              onInteractOutside={(e) => {
                const target = e.target as Node;
                if (
                  controlsRef.current?.contains(target) ||
                  (portalContainer && !portalContainer.contains(target))
                ) {
                  e.preventDefault();
                }
              }}
              className="z-30 w-80 origin-(--radix-popover-content-transform-origin) rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            >
              <div className="flex items-baseline justify-between gap-4 px-3 py-2">
                <div className="font-semibold text-sm">Notifications</div>
                {unreadCount > 0 && (
                  <button
                    className="cursor-pointer font-medium text-xs hover:underline"
                    onClick={handleMarkAllAsRead}
                    type="button"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
              <div
                aria-orientation="horizontal"
                className="-mx-1 my-1 h-px bg-border"
                role="separator"
                tabIndex={-1}
              />
              {notifications.map((notification) => (
                <div
                  className="rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent"
                  key={notification.id}
                >
                  <div className="relative flex items-start gap-3 pe-3">
                    <img
                      alt={notification.user}
                      className="size-9 shrink-0 rounded-md"
                      height={36}
                      src={notification.image}
                      width={36}
                    />
                    <div className="flex-1 space-y-1">
                      <button
                        className="cursor-pointer text-left text-foreground/80 after:absolute after:inset-0"
                        onClick={() => handleNotificationClick(notification.id)}
                        type="button"
                      >
                        <span className="font-medium text-foreground hover:underline">
                          {notification.user}
                        </span>{" "}
                        {notification.action}{" "}
                        <span className="font-medium text-foreground hover:underline">
                          {notification.target}
                        </span>
                        .
                      </button>
                      <div className="text-muted-foreground text-xs">
                        {notification.timestamp}
                      </div>
                    </div>
                    {notification.unread && (
                      <div className="absolute end-0 self-center">
                        <Dot />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
      </div>
    </div>
  );
}
