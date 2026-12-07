// 来源: https://shadcndashboard.dev/components/drawer (drawer-04) | 许可证: MIT (shadcndashboard/shadcndashboard)
// 移植说明: 将全屏固定 Drawer 改为相对迷你应用框内右侧滑出的抽屉（带遮罩与平滑位移动效），避免候选页多个弹窗互相抢占焦点与 Esc；保留原作全部样式、筛选、已读切换与 BellOff 空态，新增重置按钮方便反复体验。

import { useState } from "react";
import { Bell, BellOff, CheckCheck, RotateCcw, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/ui/tabs";
import { cn } from "@/lib/utils";

type Notification = {
  id: number;
  name: string;
  initials: string;
  color: string;
  action: string;
  target: string;
  time: string;
  read: boolean;
};

const initialNotifications: Notification[] = [
  {
    id: 1,
    name: "Maya Rivera",
    initials: "MR",
    color: "bg-teal-400/20",
    action: "commented on",
    target: "Pricing page v3",
    time: "2m ago",
    read: false,
  },
  {
    id: 2,
    name: "Leo Chen",
    initials: "LC",
    color: "bg-blue-500/20",
    action: "assigned you to",
    target: "Fix checkout bug",
    time: "18m ago",
    read: false,
  },
  {
    id: 3,
    name: "Ava Patel",
    initials: "AP",
    color: "bg-orange-400/20",
    action: "mentioned you in",
    target: "Q4 roadmap",
    time: "1h ago",
    read: false,
  },
  {
    id: 4,
    name: "Noah Kim",
    initials: "NK",
    color: "bg-sky-400/20",
    action: "approved",
    target: "Release 2.4.0",
    time: "3h ago",
    read: true,
  },
  {
    id: 5,
    name: "Zoe Martin",
    initials: "ZM",
    color: "bg-amber-300/30",
    action: "invited you to",
    target: "Design system",
    time: "Yesterday",
    read: true,
  },
];

export default function ShadcndashNotificationDrawerDemo() {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [open, setOpen] = useState(true);

  const unread = notifications.filter((item) => !item.read).length;
  const visible = filter === "unread" ? notifications.filter((item) => !item.read) : notifications;

  const markRead = (id: number) =>
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );

  const markAllRead = () =>
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));

  const resetDemo = () => {
    setNotifications(initialNotifications);
    setFilter("all");
    setOpen(true);
  };

  return (
    <div className="relative h-[470px] w-full overflow-hidden rounded-xl border border-border bg-background shadow-xs">
      {/* Mini app header hosting the bell trigger */}
      <div className="flex h-13 items-center justify-between border-b border-border bg-card/80 px-4">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-foreground/20" />
          <span className="text-sm font-medium text-foreground">Workspace</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">/ Overview</span>
        </div>

        <div className="flex items-center gap-2">
          {unread < 3 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 text-xs text-muted-foreground"
              onClick={resetDemo}
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
            aria-expanded={open}
            className="relative"
            onClick={() => setOpen((v) => !v)}
          >
            <Bell />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-orange-400 text-xs font-medium text-gray-950 tabular-nums">
                {unread}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Subtle workspace placeholder behind the slide-over drawer */}
      <div className="grid gap-3 p-5 opacity-75">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-4 w-36 rounded bg-muted" />
            <div className="h-3 w-52 rounded bg-muted/70" />
          </div>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Open Drawer
          </Button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((k) => (
            <div key={k} className="space-y-2 rounded-lg border border-border/70 bg-card p-3.5">
              <div className="h-3 w-16 rounded bg-muted" />
              <div className="h-6 w-20 rounded bg-muted/80" />
              <div className="h-2.5 w-24 rounded bg-muted/50" />
            </div>
          ))}
        </div>
        <div className="space-y-2.5 rounded-lg border border-border/70 bg-card p-4">
          <div className="h-3.5 w-28 rounded bg-muted" />
          <div className="h-24 w-full rounded bg-muted/40" />
        </div>
      </div>

      {/* Contained right-anchored drawer overlay + panel */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 z-10 bg-black/35 backdrop-blur-[1px]"
              aria-hidden="true"
            />
            <motion.aside
              key="drawer-panel"
              role="dialog"
              aria-label="Notifications"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 38 }}
              className="absolute inset-y-0 right-0 z-20 flex w-[88%] max-w-[380px] flex-col border-l border-border bg-background shadow-xl"
            >
              <div className="flex flex-col gap-3 border-b border-border p-4 pb-3 text-left">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <h2 className="text-base font-semibold leading-none text-foreground">
                      Notifications
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {unread ? `You have ${unread} unread` : "You are all caught up"}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Close notifications"
                    onClick={() => setOpen(false)}
                  >
                    <XIcon />
                  </Button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <Tabs
                    value={filter}
                    onValueChange={(value) => setFilter(value as "all" | "unread")}
                  >
                    <TabsList>
                      <TabsTrigger value="all">All</TabsTrigger>
                      <TabsTrigger value="unread">
                        Unread
                        {unread > 0 && (
                          <span className="text-muted-foreground tabular-nums">{unread}</span>
                        )}
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                  <Button variant="ghost" size="sm" onClick={markAllRead} disabled={!unread}>
                    <CheckCheck />
                    Mark all read
                  </Button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {visible.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
                    <span className="flex size-10 items-center justify-center rounded-full bg-muted">
                      <BellOff className="size-5 text-muted-foreground" />
                    </span>
                    <p className="text-sm font-medium text-foreground">No unread notifications</p>
                    <p className="text-xs text-muted-foreground">
                      New activity will show up here.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2 h-7 text-xs"
                      onClick={resetDemo}
                    >
                      <RotateCcw className="size-3" />
                      Restore demo notifications
                    </Button>
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {visible.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => markRead(item.id)}
                          className={cn(
                            "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none",
                            !item.read && "bg-sky-400/5",
                          )}
                        >
                          <Avatar className="size-8">
                            <AvatarFallback
                              className={cn("text-xs font-medium text-foreground", item.color)}
                            >
                              {item.initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="text-sm text-muted-foreground">
                              <span className="font-medium text-foreground">{item.name}</span>{" "}
                              {item.action}{" "}
                              <span className="font-medium text-foreground">{item.target}</span>
                            </span>
                            <span className="text-xs text-muted-foreground">{item.time}</span>
                          </span>
                          <span
                            className={cn(
                              "mt-1.5 size-2 shrink-0 rounded-full",
                              item.read ? "bg-transparent" : "bg-blue-500",
                            )}
                            aria-hidden="true"
                          />
                          {!item.read && <span className="sr-only">Unread</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
