// 自建仿制：参考 https://beamline.io/components/notification-center，不是原作代码
// 实现说明：按原站暗色预览与交互观察自建运维态通知弹层，包含红底未读角标铃铛、All / Unread 分段胶囊切换、双勾全部已读、New / Earlier 分区、语义状态圆图标、行悬停单条已读/忽略胶囊与空状态。

import { useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  CircleCheck,
  Info,
  RotateCcw,
  TriangleAlert,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

type FilterTab = "all" | "unread";
type SectionGroup = "New" | "Earlier";
type ItemKind = "success" | "mention" | "warning" | "info" | "neutral";

interface BeamlineNotification {
  id: string;
  group: SectionGroup;
  kind: ItemKind;
  initials?: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
}

const INITIAL_NOTIFICATIONS: BeamlineNotification[] = [
  {
    id: "bl-1",
    group: "New",
    kind: "success",
    title: "Payout sent",
    description: "$12,480.22 to the account ending 4411",
    time: "2m ago",
    unread: true,
  },
  {
    id: "bl-2",
    group: "New",
    kind: "mention",
    initials: "PN",
    title: "Priya Nair mentioned you",
    description: "“Can you check the churn numbers before Friday?”",
    time: "14m ago",
    unread: true,
  },
  {
    id: "bl-3",
    group: "New",
    kind: "warning",
    title: "API requests at 90%",
    description: "450k of 500k this month",
    time: "1h ago",
    unread: true,
  },
  {
    id: "bl-4",
    group: "Earlier",
    kind: "info",
    title: "Approval needed",
    description: "Discount of 18% on Halvane Logistics",
    time: "Yesterday",
    unread: true,
  },
  {
    id: "bl-5",
    group: "Earlier",
    kind: "neutral",
    title: "Export ready",
    description: "deals-q3.csv · 1.2 MB",
    time: "Monday",
    unread: false,
  },
];

function KindIcon({ kind, initials }: { kind: ItemKind; initials?: string }) {
  if (kind === "mention") {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#564032]/80 bg-[#3a2b21] text-[11.5px] font-medium tracking-tight text-[#e8cbb4]">
        {initials ?? "PN"}
      </span>
    );
  }
  if (kind === "success") {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#1d4b31] bg-[#10291b] text-[#3dd68c]">
        <CircleCheck className="size-4 stroke-[1.8]" />
      </span>
    );
  }
  if (kind === "warning") {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#543718] bg-[#2c1e0e] text-[#f5a623]">
        <TriangleAlert className="size-4 stroke-[1.8]" />
      </span>
    );
  }
  if (kind === "info") {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#1d3e66] bg-[#102238] text-[#52a8ff]">
        <Info className="size-4 stroke-[1.8]" />
      </span>
    );
  }
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#202024] text-neutral-400">
      <Bell className="size-3.5 stroke-[1.8]" />
    </span>
  );
}

export default function BeamlineNotificationCenterDemo() {
  const [items, setItems] = useState<BeamlineNotification[]>(INITIAL_NOTIFICATIONS);
  const [tab, setTab] = useState<FilterTab>("all");
  const [open, setOpen] = useState(true);

  const unreadCount = items.filter((item) => item.unread).length;
  const isModified =
    items.length !== INITIAL_NOTIFICATIONS.length ||
    items.some((item, i) => item.unread !== INITIAL_NOTIFICATIONS[i]?.unread);

  const filtered = tab === "unread" ? items.filter((item) => item.unread) : items;
  const groups: SectionGroup[] = ["New", "Earlier"];
  const grouped = groups
    .map((group) => ({
      group,
      rows: filtered.filter((item) => item.group === group),
    }))
    .filter((g) => g.rows.length > 0);

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: !item.unread } : item)),
    );
  };

  const markRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
  };

  const dismiss = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  const resetDemo = () => {
    setItems(INITIAL_NOTIFICATIONS);
    setTab("all");
    setOpen(true);
  };

  return (
    <div className="relative mx-auto w-full rounded-xl border border-neutral-800/90 bg-[#08080a] px-4 py-6 text-neutral-100 shadow-inner sm:px-6">
      {/* Subtle reset button top-right when interacted */}
      {isModified && (
        <button
          type="button"
          onClick={resetDemo}
          className="absolute top-3.5 right-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#141416] px-2.5 py-1 text-[11.5px] font-medium text-neutral-400 transition-colors hover:border-white/20 hover:text-neutral-100"
        >
          <RotateCcw className="size-3" />
          Reset
        </button>
      )}

      {/* Centered bell trigger with red unread badge */}
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          className={cn(
            "relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-neutral-300 transition-colors",
            open ? "bg-white/[0.08] text-white" : "hover:bg-white/[0.06] hover:text-white",
          )}
        >
          <Bell className="size-[18px] stroke-[1.75]" />
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.span
                key="count"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 520, damping: 28 }}
                className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#e5484d] px-1 text-[11px] font-semibold text-white tabular-nums shadow-xs"
              >
                {unreadCount}
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Dark high-contrast popover */}
        <div className="mt-3 min-h-[430px] w-full max-w-[404px]">
          <AnimatePresence initial={false}>
            {open && (
              <motion.section
                key="beamline-panel"
                aria-label="Notifications"
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "top center" }}
                className="w-full overflow-hidden rounded-2xl border border-white/[0.11] bg-[#141416] shadow-[0_24px_64px_rgba(0,0,0,0.72)]"
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-3">
                  <h4 className="text-[15px] font-medium tracking-[-0.01em] text-neutral-100">
                    Notifications
                  </h4>

                  <div className="flex items-center gap-1.5">
                    {/* Segmented All / Unread pill */}
                    <div
                      role="tablist"
                      aria-label="Filter notifications"
                      className="inline-flex items-center rounded-[10px] border border-white/[0.08] bg-[#0b0b0d] p-0.5"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "all"}
                        onClick={() => setTab("all")}
                        className={cn(
                          "relative cursor-pointer rounded-[8px] px-2.5 py-1 text-[12.5px] font-medium transition-colors",
                          tab === "all"
                            ? "text-white"
                            : "text-neutral-400 hover:text-neutral-200",
                        )}
                      >
                        {tab === "all" && (
                          <motion.span
                            layoutId="beamline-nc-tab-ring"
                            transition={{ type: "spring", stiffness: 520, damping: 36 }}
                            className="absolute inset-0 rounded-[8px] bg-[#1a1a1e] ring-1 ring-white/85"
                          />
                        )}
                        <span className="relative z-10">All</span>
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={tab === "unread"}
                        onClick={() => setTab("unread")}
                        className={cn(
                          "relative cursor-pointer rounded-[8px] px-2.5 py-1 text-[12.5px] font-medium tabular-nums transition-colors",
                          tab === "unread"
                            ? "text-white"
                            : "text-neutral-400 hover:text-neutral-200",
                        )}
                      >
                        {tab === "unread" && (
                          <motion.span
                            layoutId="beamline-nc-tab-ring"
                            transition={{ type: "spring", stiffness: 520, damping: 36 }}
                            className="absolute inset-0 rounded-[8px] bg-[#1a1a1e] ring-1 ring-white/85"
                          />
                        )}
                        <span className="relative z-10">
                          Unread{unreadCount > 0 ? ` ${unreadCount}` : ""}
                        </span>
                      </button>
                    </div>

                    {/* Mark all as read icon button */}
                    <button
                      type="button"
                      onClick={markAllRead}
                      disabled={unreadCount === 0}
                      title="Mark all as read"
                      aria-label="Mark all as read"
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/[0.07] hover:text-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <CheckCheck className="size-4 stroke-[1.75]" />
                    </button>
                  </div>
                </div>

                {/* Notification list */}
                <div className="max-h-[490px] overflow-y-auto px-2 py-2">
                  {grouped.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                      <div className="mb-3 flex size-10 items-center justify-center rounded-full border border-white/[0.08] bg-[#1c1c20] text-neutral-400">
                        <CheckCheck className="size-4" />
                      </div>
                      <p className="text-[13.5px] font-medium text-neutral-200">
                        {tab === "unread" ? "No unread notifications" : "All caught up"}
                      </p>
                      <p className="mt-1 text-[12px] text-neutral-500">
                        {tab === "unread"
                          ? "Switch to All to view earlier updates."
                          : "Everything has been read or dismissed."}
                      </p>
                      <button
                        type="button"
                        onClick={tab === "unread" && items.length > 0 ? () => setTab("all") : resetDemo}
                        className="mt-4 cursor-pointer rounded-lg border border-white/[0.12] bg-[#1c1c20] px-3 py-1 text-[12px] font-medium text-neutral-200 transition-colors hover:border-white/25 hover:bg-[#242429]"
                      >
                        {tab === "unread" && items.length > 0 ? "Show all" : "Restore notifications"}
                      </button>
                    </div>
                  ) : (
                    grouped.map(({ group, rows }) => (
                      <div key={group} className="mb-1 last:mb-0">
                        <div className="px-2.5 pt-2 pb-1.5 text-[12px] font-medium text-neutral-500">
                          {group}
                        </div>
                        <AnimatePresence initial={false}>
                          {rows.map((item) => (
                            <motion.div
                              key={item.id}
                              layout
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            >
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={() => markRead(item.id)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    markRead(item.id);
                                  }
                                }}
                                className="group relative flex cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-white/[0.045]"
                              >
                                <div className="mt-0.5">
                                  <KindIcon kind={item.kind} initials={item.initials} />
                                </div>

                                <div className="min-w-0 flex-1 pr-12">
                                  <p
                                    className={cn(
                                      "text-[13.5px] leading-[1.35] tracking-[-0.005em]",
                                      item.unread
                                        ? "font-medium text-neutral-100"
                                        : "font-normal text-neutral-300",
                                    )}
                                  >
                                    {item.title}
                                  </p>
                                  <p className="mt-0.5 text-[12.5px] leading-[1.38] text-neutral-400">
                                    {item.description}
                                  </p>
                                  <p className="mt-1 text-[11.5px] text-neutral-500 tabular-nums">
                                    {item.time}
                                  </p>
                                </div>

                                {/* Unread white dot (fades on hover) */}
                                {item.unread && (
                                  <span
                                    aria-label="Unread"
                                    className="pointer-events-none absolute top-4 right-3.5 size-[7px] rounded-full bg-white transition-opacity duration-150 group-hover:opacity-0 group-focus-within:opacity-0"
                                  />
                                )}

                                {/* Hover floating action pill: mark read/unread + dismiss */}
                                <div className="absolute top-2.5 right-2.5 inline-flex items-center overflow-hidden rounded-lg border border-white/[0.12] bg-[#18181b] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
                                  <button
                                    type="button"
                                    title={item.unread ? "Mark as read" : "Mark as unread"}
                                    aria-label={item.unread ? "Mark as read" : "Mark as unread"}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleRead(item.id);
                                    }}
                                    className="inline-flex size-7 cursor-pointer items-center justify-center text-neutral-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                                  >
                                    <Check className="size-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    title="Dismiss"
                                    aria-label={`Dismiss ${item.title}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      dismiss(item.id);
                                    }}
                                    className="inline-flex size-7 cursor-pointer items-center justify-center border-l border-white/[0.08] text-neutral-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                                  >
                                    <X className="size-3.5" />
                                  </button>
                                </div>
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
    </div>
  );
}
