// 自建仿制：参考 https://uibrik.com/components/notification-center，不是原作代码
// 实现说明：按原站预览截图与交互观察自建极简白底通知中心，支持铃铛角标展开/收起、Today/Yesterday/Earlier 按日分组、手绘风头像与系统图标混排、悬停显示单条清除 X、点击单条标已读、一键 Mark all as read 及清空空态与重置。

import { useState } from "react";
import { Bell, BellOff, CreditCard, Rocket, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

type DayGroup = "Today" | "Yesterday" | "Earlier";

type AvatarVariant = "maya" | "leo" | "ana" | "sam";
type SystemIconVariant = "rocket" | "card";

interface NotificationItem {
  id: string;
  group: DayGroup;
  actor?: string;
  title: string;
  body?: string;
  time: string;
  unread: boolean;
  avatar?: AvatarVariant;
  systemIcon?: SystemIconVariant;
}

const GROUP_ORDER: DayGroup[] = ["Today", "Yesterday", "Earlier"];

const INITIAL_ITEMS: NotificationItem[] = [
  {
    id: "n-1",
    group: "Today",
    actor: "Maya Chen",
    title: "commented on Pricing page",
    body: "Can we try the annual toggle above the cards?",
    time: "3m",
    unread: true,
    avatar: "maya",
  },
  {
    id: "n-2",
    group: "Today",
    title: "Deploy to production finished",
    body: "web · main · 1m 12s",
    time: "37m",
    unread: true,
    systemIcon: "rocket",
  },
  {
    id: "n-3",
    group: "Today",
    actor: "Leo Park",
    title: "merged #482 into main",
    time: "1h",
    unread: true,
    avatar: "leo",
  },
  {
    id: "n-4",
    group: "Yesterday",
    actor: "Ana Ruiz",
    title: "assigned you Onboarding checklist",
    time: "1d",
    unread: false,
    avatar: "ana",
  },
  {
    id: "n-5",
    group: "Yesterday",
    title: "Card ending 4242 expires next month",
    time: "1d",
    unread: false,
    systemIcon: "card",
  },
  {
    id: "n-6",
    group: "Earlier",
    actor: "Sam Okafor",
    title: "mentioned you in Q4 planning",
    body: "Does the launch date still hold?",
    time: "2d",
    unread: false,
    avatar: "sam",
  },
];

/** Notion 风格黑白线稿插画头像（离线自包含 SVG，还原原站温和粉彩底+极简人物线稿气质） */
function SketchAvatar({ variant }: { variant: AvatarVariant }) {
  if (variant === "maya") {
    return (
      <svg viewBox="0 0 40 40" className="size-full" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#F4EDE4" />
        {/* Hair */}
        <path
          d="M12 21c0-6.2 3.2-10.2 8-10.2s8 4 8 10.2c0 3.2-1 5.8-2.2 7.2H14.2C13 26.8 12 24.2 12 21Z"
          fill="#18181B"
        />
        {/* Shoulders */}
        <path
          d="M9.5 37c1.6-4.8 5.2-7.2 10.5-7.2s8.9 2.4 10.5 7.2"
          fill="#FFFFFF"
          stroke="#18181B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Face */}
        <ellipse cx="20" cy="20.5" rx="5.2" ry="6.2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
        {/* Hair bangs */}
        <path d="M14.8 18.2c2.2-.8 4.4-2.2 6.6-4.2 1.4 1.6 2.7 2.8 4 3.6" fill="#18181B" />
        {/* Glasses & smile */}
        <circle cx="17.8" cy="20.5" r="1.4" fill="none" stroke="#18181B" strokeWidth="1.1" />
        <circle cx="22.2" cy="20.5" r="1.4" fill="none" stroke="#18181B" strokeWidth="1.1" />
        <path d="M19.2 20.5h1.6" stroke="#18181B" strokeWidth="1.1" />
        <path d="M18.4 23.6c1 .8 2.2.8 3.2 0" fill="none" stroke="#18181B" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === "leo") {
    return (
      <svg viewBox="0 0 40 40" className="size-full" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#E9EFF7" />
        {/* Hair / hood silhouette */}
        <path
          d="M12.5 23.5c0-6.8 2.8-12 7.5-12s7.5 5.2 7.5 12c0 3-.8 5-1.5 6.5h-12c-.7-1.5-1.5-3.5-1.5-6.5Z"
          fill="#18181B"
        />
        {/* Shoulders */}
        <path
          d="M9.5 37c1.6-4.6 5.2-7 10.5-7s8.9 2.4 10.5 7"
          fill="#FFFFFF"
          stroke="#18181B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path d="M16 30.2v6.6M24 30.2v6.6" stroke="#18181B" strokeWidth="1.1" />
        {/* Face */}
        <ellipse cx="20" cy="20.2" rx="4.7" ry="5.8" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
        <circle cx="18.3" cy="20" r="0.8" fill="#18181B" />
        <circle cx="21.7" cy="20" r="0.8" fill="#18181B" />
        <path d="M18.6 23c.9.7 1.9.7 2.8 0" fill="none" stroke="#18181B" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === "ana") {
    return (
      <svg viewBox="0 0 40 40" className="size-full" aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#EFEBF6" />
        {/* Dark shirt */}
        <path
          d="M9.5 37c1.6-4.8 5.2-7.2 10.5-7.2s8.9 2.4 10.5 7.2"
          fill="#18181B"
        />
        <path d="M17.5 29.8 20 33l2.5-3.2" fill="#FFFFFF" />
        {/* Short hair */}
        <path
          d="M14 18.5c0-4.2 2.6-7.3 6.2-7.3 3.4 0 5.8 2.4 6 6.2-.9-.6-2.2-.9-3.7-.7-2 .2-4.2 1.2-8.5 1.8Z"
          fill="#18181B"
        />
        {/* Face */}
        <ellipse cx="20" cy="20.8" rx="5.1" ry="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
        <path d="M14.8 18.2c2.2-.4 5.8-1.4 8.2-3.2 1.2 1.2 2 2.2 2.2 3.2" fill="#18181B" />
        <circle cx="18.1" cy="20.6" r="0.85" fill="#18181B" />
        <circle cx="21.9" cy="20.6" r="0.85" fill="#18181B" />
        <path d="M18.2 23.6c1.1.9 2.5.9 3.6 0" fill="none" stroke="#18181B" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" className="size-full" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#E8F3EB" />
      {/* Spotted sweater */}
      <path
        d="M9.5 37c1.6-4.8 5.2-7.2 10.5-7.2s8.9 2.4 10.5 7.2"
        fill="#FFFFFF"
        stroke="#18181B"
        strokeWidth="1.5"
      />
      <circle cx="15" cy="34" r="1" fill="#18181B" />
      <circle cx="20" cy="33" r="1" fill="#18181B" />
      <circle cx="25" cy="34" r="1" fill="#18181B" />
      <circle cx="17.5" cy="36.2" r="1" fill="#18181B" />
      <circle cx="22.5" cy="36.2" r="1" fill="#18181B" />
      {/* Hair */}
      <path
        d="M14.5 18c-.2-4 2.4-6.8 5.8-6.8s5.6 2.8 5.4 6.8"
        fill="#18181B"
      />
      {/* Face */}
      <ellipse cx="20" cy="20.8" rx="5" ry="5.9" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
      <path d="M15.4 17.8c2-.8 5.2-1.2 9.2 0-.6-2.8-2.4-4.4-4.6-4.4-2.2 0-4 1.6-4.6 4.4Z" fill="#18181B" />
      <circle cx="18.2" cy="20.6" r="0.85" fill="#18181B" />
      <circle cx="21.8" cy="20.6" r="0.85" fill="#18181B" />
      <path d="M18.6 23.8c.9.6 1.9.6 2.8 0" fill="none" stroke="#18181B" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export default function UibrikNotificationCenterDemo() {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_ITEMS);
  const [open, setOpen] = useState(true);

  const unreadCount = items.filter((item) => item.unread).length;
  const isModified =
    items.length !== INITIAL_ITEMS.length ||
    items.some((item, idx) => item.unread !== INITIAL_ITEMS[idx]?.unread);

  const handleMarkRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
  };

  const handleDismiss = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMarkAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const handleReset = () => {
    setItems(INITIAL_ITEMS);
    setOpen(true);
  };

  const grouped = GROUP_ORDER.map((group) => ({
    group,
    items: items.filter((item) => item.group === group),
  })).filter((section) => section.items.length > 0);

  return (
    <div className="mx-auto flex w-full max-w-[392px] flex-col items-end">
      {/* Top trigger bar: subtle Reset on left when modified, bell badge on right */}
      <div className="mb-2.5 flex w-full items-center justify-between">
        <div>
          {isModified && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[12px] font-medium text-neutral-500 shadow-2xs transition-colors hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          className={cn(
            "relative inline-flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors",
            open
              ? "bg-neutral-200/80 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100"
              : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200/75 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800",
          )}
        >
          <Bell className="size-[18px] stroke-[1.9]" />
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.span
                key="badge"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 28 }}
                className="absolute -top-0.5 -right-0.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-neutral-900 px-1 text-[11px] font-semibold text-white tabular-nums ring-2 ring-white dark:bg-white dark:text-neutral-950 dark:ring-neutral-950"
              >
                {unreadCount}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Floating minimalist popover panel */}
      <div className="min-h-[430px] w-full">
        <AnimatePresence initial={false}>
          {open && (
            <motion.section
              key="panel"
              aria-label="Notifications"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "top right" }}
              className="w-full overflow-hidden rounded-[22px] border border-neutral-200/85 bg-white shadow-[0_14px_40px_rgb(0_0_0/0.08),0_2px_6px_rgb(0_0_0/0.03)] dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-[0_16px_44px_rgb(0_0_0/0.5)]"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <div className="flex items-baseline gap-2">
                  <h4 className="text-[14.5px] font-semibold tracking-[-0.015em] text-neutral-950 dark:text-neutral-50">
                    Notifications
                  </h4>
                  {unreadCount > 0 && (
                    <span className="text-[13px] font-normal text-neutral-500 tabular-nums dark:text-neutral-400">
                      {unreadCount} new
                    </span>
                  )}
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="cursor-pointer text-[12.5px] font-medium text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-100"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              {/* Scrollable day-grouped list */}
              <div className="max-h-[468px] overflow-y-auto px-2 pb-3">
                {grouped.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                    <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 dark:bg-neutral-900 dark:text-neutral-500">
                      <BellOff className="size-4" />
                    </div>
                    <p className="text-[14px] font-medium text-neutral-800 dark:text-neutral-200">
                      You&apos;re all caught up
                    </p>
                    <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                      New notifications will show up here.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-4 cursor-pointer rounded-full border border-neutral-200 px-3 py-1 text-[12px] font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-900"
                    >
                      Restore sample items
                    </button>
                  </div>
                ) : (
                  grouped.map(({ group, items: groupItems }) => (
                    <div key={group} className="mt-1 first:mt-0">
                      <div className="px-3 pt-2.5 pb-1.5 text-[12px] font-medium text-neutral-400 dark:text-neutral-500">
                        {group}
                      </div>
                      <AnimatePresence initial={false}>
                        {groupItems.map((item) => (
                          <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => handleMarkRead(item.id)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  handleMarkRead(item.id);
                                }
                              }}
                              className="group relative flex cursor-pointer items-start gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors hover:bg-neutral-100/85 dark:hover:bg-neutral-900/90"
                            >
                              {/* Avatar or System Icon */}
                              <div className="mt-0.5 size-9 shrink-0 overflow-hidden rounded-full">
                                {item.avatar ? (
                                  <SketchAvatar variant={item.avatar} />
                                ) : (
                                  <div className="flex size-full items-center justify-center rounded-full border border-neutral-200/75 bg-neutral-100/80 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                                    {item.systemIcon === "rocket" ? (
                                      <Rocket className="size-4 stroke-[1.75]" />
                                    ) : (
                                      <CreditCard className="size-4 stroke-[1.75]" />
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Content */}
                              <div className="min-w-0 flex-1 pr-10">
                                <p className="text-[13.5px] leading-[1.4] tracking-[-0.006em]">
                                  {item.actor ? (
                                    <>
                                      <span
                                        className={cn(
                                          "font-semibold",
                                          item.unread
                                            ? "text-neutral-950 dark:text-neutral-50"
                                            : "text-neutral-800 dark:text-neutral-200",
                                        )}
                                      >
                                        {item.actor}
                                      </span>{" "}
                                      <span
                                        className={cn(
                                          item.unread
                                            ? "text-neutral-700 dark:text-neutral-300"
                                            : "text-neutral-500 dark:text-neutral-400",
                                        )}
                                      >
                                        {item.title}
                                      </span>
                                    </>
                                  ) : (
                                    <span
                                      className={cn(
                                        item.unread
                                          ? "font-medium text-neutral-800 dark:text-neutral-100"
                                          : "font-normal text-neutral-500 dark:text-neutral-400",
                                      )}
                                    >
                                      {item.title}
                                    </span>
                                  )}
                                </p>
                                {item.body && (
                                  <p className="mt-0.5 text-[13px] leading-[1.38] text-neutral-500 dark:text-neutral-400">
                                    {item.body}
                                  </p>
                                )}
                              </div>

                              {/* Right side: timestamp + unread dot (fades out on hover for X button) */}
                              <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-1.5 transition-opacity duration-150 group-hover:opacity-0 group-focus-within:opacity-0">
                                <span className="text-[12px] text-neutral-400 tabular-nums dark:text-neutral-500">
                                  {item.time}
                                </span>
                                {item.unread && (
                                  <span
                                    aria-label="Unread"
                                    className="size-[6px] rounded-full bg-neutral-900 dark:bg-neutral-100"
                                  />
                                )}
                              </div>

                              {/* Hover dismiss button */}
                              <button
                                type="button"
                                aria-label={`Dismiss: ${item.title}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDismiss(item.id);
                                }}
                                className="absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 opacity-0 transition-all duration-150 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-neutral-200/70 hover:text-neutral-800 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                              >
                                <X className="size-3.5" />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  ))
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
