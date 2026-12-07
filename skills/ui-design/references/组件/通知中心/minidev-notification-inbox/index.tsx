// 来源：https://ui.minidev.pro/docs/notification-inbox | 许可证：MIT（amankaushik481/minidev-ui LICENSE）
// 移植说明：完整保留原作 @base-ui/react/popover 结构与交互；补齐 MiniDev UI 设计 token 到 minidev-notification-inbox.css（加 minidev-notification-inbox- 前缀并支持深浅色）；Popover 改为非模态、portal 到 Demo 容器内并关闭自动聚焦；外层提供默认/空状态切换与重置按钮。

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import {
  AtSignIcon,
  BellIcon,
  CheckCheckIcon,
  GitPullRequestIcon,
  MessageSquareIcon,
  RotateCcwIcon,
  UserPlusIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { VariantTabs } from "@/lib/variant-tabs";
import "./minidev-notification-inbox.css";

type Note = {
  id: string;
  kind: "mention" | "comment" | "invite" | "review";
  who: string;
  text: string;
  time: string;
  unread?: boolean;
};

const SAMPLE: Note[] = [
  {
    id: "1",
    kind: "mention",
    who: "Mira Sato",
    text: "mentioned you in Q3 roadmap: “@ada can you own pricing?”",
    time: "2m",
    unread: true,
  },
  {
    id: "2",
    kind: "review",
    who: "Leo Brandt",
    text: "requested your review on #482 Billing redesign",
    time: "18m",
    unread: true,
  },
  {
    id: "3",
    kind: "comment",
    who: "Tomás Reyes",
    text: "replied to your comment on Invoices",
    time: "1h",
    unread: true,
  },
  {
    id: "4",
    kind: "invite",
    who: "Northwind Labs",
    text: "invited you to the Finance workspace",
    time: "Yesterday",
  },
  {
    id: "5",
    kind: "comment",
    who: "Ada Okafor",
    text: "resolved the thread on Onboarding copy",
    time: "Mon",
  },
];

const KIND = {
  mention: { icon: AtSignIcon, tone: "text-(--minidev-notification-inbox-accent-fg)" },
  comment: { icon: MessageSquareIcon, tone: "text-(--minidev-notification-inbox-fg-muted)" },
  invite: { icon: UserPlusIcon, tone: "text-(--minidev-notification-inbox-success)" },
  review: { icon: GitPullRequestIcon, tone: "text-(--minidev-notification-inbox-info)" },
};

type NotificationInboxProps = {
  notes?: Note[];
  onOpenNote?: (note: Note) => void;
  onMarkAllRead?: () => void;
  viewAllHref?: string;
  className?: string;
  portalContainer?: HTMLElement | null;
  defaultOpen?: boolean;
};

function NotificationInbox({
  notes: initial = SAMPLE,
  onOpenNote,
  onMarkAllRead,
  viewAllHref = "#activity",
  className,
  portalContainer,
  defaultOpen = false,
}: NotificationInboxProps) {
  const [notes, setNotes] = React.useState(initial);
  const [tab, setTab] = React.useState<"all" | "mentions">("all");
  const [open, setOpen] = React.useState(defaultOpen);
  const unread = notes.filter((n) => n.unread).length;
  const list = tab === "all" ? notes : notes.filter((n) => n.kind === "mention");

  return (
    <PopoverPrimitive.Root
      modal={false}
      open={open}
      onOpenChange={(next, details) => {
        if (
          !next &&
          details.reason === "outside-press" &&
          portalContainer &&
          details.event?.target instanceof Node &&
          !portalContainer.contains(details.event.target)
        ) {
          return;
        }
        setOpen(next);
      }}
    >
      <PopoverPrimitive.Trigger
        data-slot="notification-inbox"
        className={cn(
          "relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-(--minidev-notification-inbox-border) bg-(--minidev-notification-inbox-surface) text-(--minidev-notification-inbox-fg-muted) shadow-(--minidev-notification-inbox-shadow-key) outline-none transition-colors hover:text-(--minidev-notification-inbox-fg) focus-visible:ring-2 focus-visible:ring-(--minidev-notification-inbox-accent) data-popup-open:text-(--minidev-notification-inbox-fg)",
          className,
        )}
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      >
        <BellIcon className="size-4" />
        {unread ? (
          <span
            aria-hidden
            className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full border-2 border-(--minidev-notification-inbox-bg) bg-(--minidev-notification-inbox-accent) px-1 text-[10px] font-semibold text-(--minidev-notification-inbox-on-accent) tabular-nums"
          >
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
        <PopoverPrimitive.Positioner sideOffset={8} align="end" className="z-30">
          <PopoverPrimitive.Popup
            initialFocus={false}
            finalFocus={false}
            data-slot="notification-inbox-content"
            aria-label="Notifications"
            className="w-[380px] max-w-[calc(100vw-2rem)] origin-(--transform-origin) overflow-hidden rounded-2xl border border-(--minidev-notification-inbox-border) bg-(--minidev-notification-inbox-raised) text-(--minidev-notification-inbox-fg) shadow-(--minidev-notification-inbox-shadow-overlay) outline-none transition-[opacity,transform] duration-200 ease-(--minidev-notification-inbox-ease-hairline) data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[ending-style]:duration-[160ms] data-[ending-style]:ease-(--minidev-notification-inbox-ease-exit) data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0"
          >
            <div className="flex items-center justify-between border-b border-(--minidev-notification-inbox-border) px-4 pt-3">
              <div className="flex gap-4">
                {(["all", "mentions"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    aria-pressed={tab === t}
                    className={cn(
                      "relative cursor-pointer rounded-sm pb-2.5 text-[0.8125rem] font-medium capitalize outline-none transition-[color] duration-[70ms] focus-visible:ring-2 focus-visible:ring-(--minidev-notification-inbox-accent)",
                      tab === t
                        ? "text-(--minidev-notification-inbox-fg)"
                        : "text-(--minidev-notification-inbox-fg-muted) hover:text-(--minidev-notification-inbox-fg)",
                    )}
                  >
                    {t}
                    {t === "all" && unread ? (
                      <span className="ml-1.5 rounded-full bg-(--minidev-notification-inbox-accent-soft) px-1.5 text-[10px] text-(--minidev-notification-inbox-accent-fg) tabular-nums">
                        {unread}
                        <span className="sr-only"> unread</span>
                      </span>
                    ) : null}
                    {tab === t ? (
                      <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-(--minidev-notification-inbox-fg)" />
                    ) : null}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!unread}
                onClick={() => {
                  setNotes((n) => n.map((x) => ({ ...x, unread: false })));
                  onMarkAllRead?.();
                }}
                className="-mt-2 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-xs text-(--minidev-notification-inbox-fg-muted) outline-none transition-[background-color,color] duration-[70ms] hover:bg-(--minidev-notification-inbox-sunken) hover:text-(--minidev-notification-inbox-fg) focus-visible:ring-2 focus-visible:ring-(--minidev-notification-inbox-accent) disabled:cursor-default disabled:opacity-40"
              >
                <CheckCheckIcon aria-hidden className="size-3.5" /> Mark all read
              </button>
            </div>
            <ul className="max-h-[360px] overflow-y-auto p-1.5">
              {list.length ? (
                list.map((n) => {
                  const K = KIND[n.kind];
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setNotes((all) =>
                            all.map((x) => (x.id === n.id ? { ...x, unread: false } : x)),
                          );
                          onOpenNote?.(n);
                        }}
                        className="flex w-full cursor-pointer items-start gap-3 rounded-xl p-2.5 text-left outline-none transition-[background-color] duration-[70ms] hover:bg-(--minidev-notification-inbox-sunken) focus-visible:bg-(--minidev-notification-inbox-sunken) focus-visible:ring-2 focus-visible:ring-(--minidev-notification-inbox-accent) focus-visible:ring-inset"
                      >
                        <span aria-hidden className="relative">
                          <span className="grid size-8 place-items-center rounded-full border border-(--minidev-notification-inbox-border) bg-(--minidev-notification-inbox-sunken) text-[10px] font-semibold text-(--minidev-notification-inbox-fg-muted)">
                            {n.who
                              .split(" ")
                              .map((p) => p[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                          <span
                            className={cn(
                              "absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-full border border-(--minidev-notification-inbox-border) bg-(--minidev-notification-inbox-raised)",
                              K.tone,
                            )}
                          >
                            <K.icon className="size-2.5" />
                          </span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.8125rem] leading-[1.45] text-(--minidev-notification-inbox-fg-muted)">
                            <span className="font-medium text-(--minidev-notification-inbox-fg)">
                              {n.who}
                            </span>{" "}
                            {n.text}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-(--minidev-notification-inbox-fg-subtle)">
                            {n.time}
                          </span>
                        </span>
                        {n.unread ? (
                          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-(--minidev-notification-inbox-accent)">
                            <span className="sr-only">Unread</span>
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="grid place-items-center gap-1 px-6 py-12 text-center">
                  {tab === "mentions" ? (
                    <AtSignIcon
                      aria-hidden
                      className="size-5 text-(--minidev-notification-inbox-fg-subtle)"
                    />
                  ) : (
                    <BellIcon
                      aria-hidden
                      className="size-5 text-(--minidev-notification-inbox-fg-subtle)"
                    />
                  )}
                  <p className="mt-1 text-[0.8125rem] font-medium text-(--minidev-notification-inbox-fg)">
                    {tab === "mentions" ? "No mentions yet" : "You're all caught up"}
                  </p>
                  <p className="text-xs text-(--minidev-notification-inbox-fg-muted)">
                    {tab === "mentions"
                      ? "When someone @mentions you, it shows up here."
                      : "New activity on your work shows up here."}
                  </p>
                </li>
              )}
            </ul>
            {viewAllHref ? (
              <div className="border-t border-(--minidev-notification-inbox-border) bg-(--minidev-notification-inbox-sunken)/50 px-4 py-2.5 text-center">
                <a
                  href={viewAllHref}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                  }}
                  className="rounded-sm text-xs font-medium text-(--minidev-notification-inbox-fg-muted) outline-none transition-[color] duration-[70ms] hover:text-(--minidev-notification-inbox-fg) focus-visible:ring-2 focus-visible:ring-(--minidev-notification-inbox-accent)"
                >
                  View all activity
                </a>
              </div>
            ) : null}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

const MODES = [
  { key: "filled", label: "默认列表 (5)" },
  { key: "empty", label: "空状态" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];

export default function MinidevNotificationInboxDemo() {
  const [portalContainer, setPortalContainer] = React.useState<HTMLDivElement | null>(null);
  const [mode, setMode] = React.useState<ModeKey>("filled");
  const [resetKey, setResetKey] = React.useState(0);

  return (
    <div
      ref={setPortalContainer}
      className="minidev-notification-inbox-scope relative flex min-h-[530px] w-full flex-col rounded-xl border bg-background"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <VariantTabs items={MODES} value={mode} onChange={setMode} ariaLabel="示例状态" />
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            onClick={() => setResetKey((k) => k + 1)}
          >
            <RotateCcwIcon className="size-3" />
            重置
          </Button>
        </div>

        <NotificationInbox
          key={`${mode}-${resetKey}`}
          notes={mode === "empty" ? [] : SAMPLE}
          defaultOpen
          portalContainer={portalContainer}
        />
      </div>
    </div>
  );
}

export { NotificationInbox };
export type { NotificationInboxProps, Note as NotificationInboxNote };
