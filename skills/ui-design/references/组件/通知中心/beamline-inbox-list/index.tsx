// 自建仿制：参考 https://beamline.io/components/inbox-list，不是原作代码
// 实现说明：按原站高密度暗色收件箱实拍与交互观察自建，还原全选/半选复选框与批量操作顶栏（Archive / Mark read / Delete）、按日时间桶分组（Today / Yesterday / This week / Earlier this month / October / Undated）、星标、多色分类标签、附件标识、悬停行内三动作、原地虚线框 Undo 恢复条以及聚焦容器内的键盘分诊。

import { useState, type KeyboardEvent } from "react";
import {
  Archive,
  Check,
  Inbox,
  Mail,
  MailOpen,
  Minus,
  Paperclip,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

type TimeBucket =
  | "Today"
  | "Yesterday"
  | "This week"
  | "Earlier this month"
  | "October"
  | "Undated";

type LabelTone = "Refund" | "Bug" | "Enterprise" | "Billing" | "API" | "Sales" | "Alert";

interface InboxConversation {
  id: string;
  bucket: TimeBucket;
  initials: string;
  avatarClass: string;
  sender: string;
  threadCount?: number;
  subject: string;
  snippet: string;
  labels: LabelTone[];
  hasAttachment?: boolean;
  time?: string;
  unread: boolean;
  starred: boolean;
}

interface UndoRecord {
  action: "Archived" | "Deleted";
  items: { item: InboxConversation; index: number }[];
  bucket: TimeBucket;
}

const BUCKET_ORDER: TimeBucket[] = [
  "Today",
  "Yesterday",
  "This week",
  "Earlier this month",
  "October",
  "Undated",
];

const LABEL_STYLES: Record<LabelTone, string> = {
  Refund: "border-[#54371a] bg-[#312111] text-[#e5a24a]",
  Bug: "border-[#59242b] bg-[#36171c] text-[#f0717e]",
  Enterprise: "border-white/[0.12] bg-[#26262a] text-neutral-300",
  Billing: "border-white/[0.09] bg-[#212125] text-neutral-400",
  API: "border-[#213e66] bg-[#13243b] text-[#66a8ff]",
  Sales: "border-[#1d4a32] bg-[#112a1d] text-[#4ade80]",
  Alert: "border-[#59301e] bg-[#341c13] text-[#fb923c]",
};

const INITIAL_CONVERSATIONS: InboxConversation[] = [
  {
    id: "c-1",
    bucket: "Today",
    initials: "DR",
    avatarClass: "bg-[#1e2c42] text-[#8ab4f8]",
    sender: "Dana Ruiz",
    subject: "Refund for a damaged desk lamp (#48213)",
    snippet: "The lamp arrived with a cracked shade. Photos attached. Could you refund it or send a new one?",
    labels: ["Refund"],
    hasAttachment: true,
    time: "9:42 AM",
    unread: true,
    starred: false,
  },
  {
    id: "c-2",
    bucket: "Today",
    initials: "MJ",
    avatarClass: "bg-[#1d3138] text-[#7dd3fc]",
    sender: "Marcus Johnson",
    threadCount: 4,
    subject: "SSO login loops back to the sign-in page",
    snippet: "Since this morning our team gets sent back to sign in after Okta. Started around 8:10.",
    labels: ["Bug", "Enterprise"],
    time: "8:31 AM",
    unread: true,
    starred: true,
  },
  {
    id: "c-3",
    bucket: "Today",
    initials: "CN",
    avatarClass: "bg-[#28282d] text-neutral-300",
    sender: "Chloe Nguyen",
    threadCount: 3,
    subject: "Invoice address change",
    snippet: "Thanks, that worked. Can the October invoice go to the new address too?",
    labels: ["Billing"],
    time: "7:05 AM",
    unread: false,
    starred: false,
  },
  {
    id: "c-4",
    bucket: "Yesterday",
    initials: "RS",
    avatarClass: "bg-[#1f2e40] text-[#93c5fd]",
    sender: "Ryan Sullivan",
    subject: "Webhook retries: how many and how often?",
    snippet: "We saw three deliveries for one event yesterday. Is there a back-off schedule documented?",
    labels: ["API"],
    time: "Mon",
    unread: true,
    starred: false,
  },
  {
    id: "c-5",
    bucket: "Yesterday",
    initials: "SR",
    avatarClass: "bg-[#3d2124] text-[#fca5a5]",
    sender: "Sofia Ramirez",
    subject: "Seats for the new design team",
    snippet: "We're adding six people next week. Is the price the same per seat on the annual plan?",
    labels: ["Sales"],
    time: "Mon",
    unread: false,
    starred: true,
  },
  {
    id: "c-6",
    bucket: "This week",
    initials: "HW",
    avatarClass: "bg-[#27272b] text-neutral-300",
    sender: "Hannah Walsh",
    threadCount: 2,
    subject: "Export to CSV drops the last column",
    snippet: "When the table has more than 40 columns the export stops at 40. Sample file attached.",
    labels: ["Bug"],
    hasAttachment: true,
    time: "Sat",
    unread: false,
    starred: false,
  },
  {
    id: "c-7",
    bucket: "This week",
    initials: "DK",
    avatarClass: "bg-[#1f3035] text-[#94a3b8]",
    sender: "Daniel Kim",
    subject: "(no subject)",
    snippet: "Quick one: is there an EU data region yet?",
    labels: [],
    time: "Thu",
    unread: false,
    starred: false,
  },
  {
    id: "c-8",
    bucket: "Earlier this month",
    initials: "AM",
    avatarClass: "bg-[#23273b] text-[#a5b4fc]",
    sender: "Ava Mitchell",
    subject: "Security questionnaire for procurement",
    snippet: "Our procurement team sent the attached questionnaire. Deadline is the end of the month.",
    labels: ["Enterprise"],
    hasAttachment: true,
    time: "Nov 12",
    unread: false,
    starred: false,
  },
  {
    id: "c-9",
    bucket: "October",
    initials: "JR",
    avatarClass: "bg-[#1b2e25] text-[#6ee7b7]",
    sender: "Jordan Reyes",
    subject: "Thanks for the fast fix",
    snippet: "Everything works again on our side. Appreciate the quick turnaround.",
    labels: [],
    time: "Oct 29",
    unread: false,
    starred: false,
  },
  {
    id: "c-10",
    bucket: "Undated",
    initials: "IM",
    avatarClass: "bg-[#352418] text-[#fdba74]",
    sender: "Integration monitor",
    subject: "Sync paused: Salesforce token expired",
    snippet: "The nightly sync could not sign in. Reconnect the integration to resume.",
    labels: ["Alert"],
    unread: true,
    starred: false,
  },
];

function DarkCheckbox({
  checked,
  indeterminate,
  onClick,
  ariaLabel,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onClick: () => void;
  ariaLabel: string;
}) {
  const active = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition-colors",
        active
          ? "border-white bg-white text-neutral-950"
          : "border-white/[0.22] bg-transparent hover:border-white/45",
      )}
    >
      {indeterminate ? (
        <Minus className="size-3 stroke-[2.8]" />
      ) : checked ? (
        <Check className="size-3 stroke-[2.8]" />
      ) : null}
    </button>
  );
}

export default function BeamlineInboxListDemo() {
  const [items, setItems] = useState<InboxConversation[]>(INITIAL_CONVERSATIONS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string>("c-2");
  const [undo, setUndo] = useState<UndoRecord | null>(null);

  const unreadCount = items.filter((item) => item.unread).length;
  const allSelected = items.length > 0 && selectedIds.length === items.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < items.length;
  const selectedHaveUnread = items.some(
    (item) => selectedIds.includes(item.id) && item.unread,
  );
  const isModified =
    items.length !== INITIAL_CONVERSATIONS.length ||
    items.some(
      (item, idx) =>
        item.id !== INITIAL_CONVERSATIONS[idx]?.id ||
        item.unread !== INITIAL_CONVERSATIONS[idx]?.unread ||
        item.starred !== INITIAL_CONVERSATIONS[idx]?.starred,
    );

  const toggleSelectAll = () => {
    if (selectedIds.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((item) => item.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleStar = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, starred: !item.starred } : item,
      ),
    );
  };

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, unread: !item.unread } : item,
      ),
    );
  };

  const openRow = (id: string) => {
    setActiveId(id);
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    );
  };

  const removeItems = (ids: string[], action: "Archived" | "Deleted") => {
    if (ids.length === 0) return;
    const removed: { item: InboxConversation; index: number }[] = [];
    items.forEach((item, index) => {
      if (ids.includes(item.id)) removed.push({ item, index });
    });
    if (removed.length === 0) return;
    setUndo({
      action,
      items: removed,
      bucket: removed[0].item.bucket,
    });
    setItems((prev) => prev.filter((item) => !ids.includes(item.id)));
    setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
  };

  const handleBulkToggleRead = () => {
    const nextUnread = !selectedHaveUnread;
    setItems((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id) ? { ...item, unread: nextUnread } : item,
      ),
    );
    setSelectedIds([]);
  };

  const handleUndo = () => {
    if (!undo) return;
    setItems((prev) => {
      const next = [...prev];
      const sorted = [...undo.items].sort((a, b) => a.index - b.index);
      for (const entry of sorted) {
        const idx = Math.min(entry.index, next.length);
        next.splice(idx, 0, entry.item);
      }
      return next;
    });
    setUndo(null);
  };

  const handleReset = () => {
    setItems(INITIAL_CONVERSATIONS);
    setSelectedIds([]);
    setActiveId("c-2");
    setUndo(null);
  };

  // Container-scoped keyboard shortcuts (only active when user focuses inside the list)
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (items.length === 0) return;
    const currentIndex = Math.max(
      0,
      items.findIndex((item) => item.id === activeId),
    );
    const current = items[currentIndex];
    if (!current) return;

    if (e.key === "j" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = items[Math.min(currentIndex + 1, items.length - 1)];
      if (next) setActiveId(next.id);
    } else if (e.key === "k" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = items[Math.max(currentIndex - 1, 0)];
      if (prev) setActiveId(prev.id);
    } else if (e.key === "x") {
      e.preventDefault();
      toggleSelectOne(current.id);
    } else if (e.key === "s") {
      e.preventDefault();
      toggleStar(current.id);
    } else if (e.key === "u") {
      e.preventDefault();
      toggleRead(current.id);
    } else if (e.key === "e") {
      e.preventDefault();
      removeItems([current.id], "Archived");
    } else if (e.key === "Enter") {
      e.preventDefault();
      openRow(current.id);
    }
  };

  const bucketsToRender = BUCKET_ORDER.filter(
    (bucket) =>
      items.some((item) => item.bucket === bucket) || undo?.bucket === bucket,
  );

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Support inbox list"
      className="w-full overflow-hidden rounded-xl border border-white/[0.1] bg-[#0b0b0d] text-neutral-100 shadow-[0_14px_40px_rgba(0,0,0,0.45)] outline-none focus-visible:ring-1 focus-visible:ring-white/30"
    >
      {/* Top header / bulk selection toolbar */}
      <div className="flex h-11 items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0f0f12] px-3.5">
        <div className="flex items-center gap-2.5">
          <DarkCheckbox
            checked={allSelected}
            indeterminate={someSelected}
            onClick={toggleSelectAll}
            ariaLabel={selectedIds.length > 0 ? "Clear selection" : "Select all conversations"}
          />
          {selectedIds.length > 0 ? (
            <span className="text-[13px] font-medium text-neutral-100 tabular-nums">
              {selectedIds.length} selected
            </span>
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="text-[13.5px] font-medium text-neutral-100">
                Support
              </span>
              <span className="text-[12.5px] text-neutral-500 tabular-nums">
                {unreadCount} unread
              </span>
            </div>
          )}
        </div>

        {selectedIds.length > 0 ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => removeItems(selectedIds, "Archived")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-neutral-300 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <Archive className="size-3.5" />
              Archive
            </button>
            <button
              type="button"
              onClick={handleBulkToggleRead}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-neutral-300 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              {selectedHaveUnread ? (
                <MailOpen className="size-3.5" />
              ) : (
                <Mail className="size-3.5" />
              )}
              {selectedHaveUnread ? "Mark read" : "Mark unread"}
            </button>
            <button
              type="button"
              onClick={() => removeItems(selectedIds, "Deleted")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-neutral-300 transition-colors hover:bg-white/[0.08] hover:text-red-300"
            >
              <Trash2 className="size-3.5" />
              Delete
            </button>
          </div>
        ) : (
          isModified && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/[0.1] bg-[#16161a] px-2 py-0.5 text-[11.5px] font-medium text-neutral-400 transition-colors hover:border-white/20 hover:text-neutral-100"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          )
        )}
      </div>

      {/* Grouped conversation list */}
      <div className="max-h-[504px] overflow-y-auto px-1.5 pb-2">
        {bucketsToRender.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-full border border-white/[0.08] bg-[#17171b] text-neutral-400">
              <Inbox className="size-4" />
            </div>
            <p className="text-[13.5px] font-medium text-neutral-200">
              Inbox zero
            </p>
            <p className="mt-1 text-[12px] text-neutral-500">
              All support conversations have been triaged.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 cursor-pointer rounded-lg border border-white/[0.12] bg-[#1a1a1f] px-3 py-1 text-[12px] font-medium text-neutral-200 transition-colors hover:border-white/25 hover:bg-[#232329]"
            >
              Restore conversations
            </button>
          </div>
        ) : (
          bucketsToRender.map((bucket) => {
            const rows = items.filter((item) => item.bucket === bucket);
            const showUndoHere = undo?.bucket === bucket;

            return (
              <div key={bucket}>
                <div className="px-2.5 pt-3 pb-1.5 text-[11.5px] font-medium text-neutral-500">
                  {bucket}
                </div>

                {/* In-place dashed Undo bar (matches Beamline hover-archive Undo feedback) */}
                <AnimatePresence initial={false}>
                  {showUndoHere && undo && (
                    <motion.div
                      key="undo-bar"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0, overflow: "hidden" }}
                      transition={{ duration: 0.16 }}
                      className="mb-1"
                    >
                      <div className="flex items-center justify-between rounded-lg border border-dashed border-white/[0.15] bg-[#222226] px-3 py-2 text-[12.5px] text-neutral-300">
                        <span>
                          {undo.action} {undo.items.length}{" "}
                          {undo.items.length === 1 ? "conversation" : "conversations"}
                        </span>
                        <button
                          type="button"
                          onClick={handleUndo}
                          className="cursor-pointer rounded px-1.5 py-0.5 text-[12.5px] font-medium text-white transition-colors hover:bg-white/10"
                        >
                          Undo
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence initial={false}>
                  {rows.map((item) => {
                    const isChecked = selectedIds.includes(item.id);
                    const isActive = activeId === item.id;

                    return (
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
                          tabIndex={-1}
                          onClick={() => openRow(item.id)}
                          className={cn(
                            "group relative flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors sm:gap-2.5",
                            isActive
                              ? "bg-[#242428] ring-1 ring-white/[0.08]"
                              : isChecked
                                ? "bg-white/[0.06]"
                                : "hover:bg-white/[0.045]",
                          )}
                        >
                          {/* Checkbox */}
                          <DarkCheckbox
                            checked={isChecked}
                            onClick={() => toggleSelectOne(item.id)}
                            ariaLabel={`Select ${item.sender}`}
                          />

                          {/* Star toggle */}
                          <button
                            type="button"
                            aria-label={item.starred ? "Unstar" : "Star"}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleStar(item.id);
                            }}
                            className={cn(
                              "inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded transition-colors",
                              item.starred
                                ? "text-amber-400"
                                : "text-neutral-600 hover:text-neutral-300",
                            )}
                          >
                            <Star
                              className={cn(
                                "size-3.5",
                                item.starred && "fill-amber-400",
                              )}
                            />
                          </button>

                          {/* Monogram avatar */}
                          <span
                            className={cn(
                              "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-medium tracking-tight select-none",
                              item.avatarClass,
                            )}
                          >
                            {item.initials}
                          </span>

                          {/* Unread dot + Sender + Thread count */}
                          <div className="flex w-[112px] shrink-0 items-center gap-1.5 sm:w-[138px]">
                            {item.unread && (
                              <span
                                aria-label="Unread"
                                className="size-[6px] shrink-0 rounded-full bg-white"
                              />
                            )}
                            <span
                              className={cn(
                                "truncate text-[13px]",
                                item.unread
                                  ? "font-semibold text-white"
                                  : "font-normal text-neutral-300",
                              )}
                            >
                              {item.sender}
                            </span>
                            {item.threadCount && (
                              <span className="shrink-0 text-[11.5px] text-neutral-500 tabular-nums">
                                {item.threadCount}
                              </span>
                            )}
                          </div>

                          {/* Subject + Snippet */}
                          <div className="min-w-0 flex-1 truncate text-[13px]">
                            <span
                              className={cn(
                                item.unread
                                  ? "font-semibold text-white"
                                  : "font-normal text-neutral-300",
                              )}
                            >
                              {item.subject}
                            </span>
                            <span className="text-neutral-500">
                              {" "}
                              – {item.snippet}
                            </span>
                          </div>

                          {/* Category pills */}
                          {item.labels.length > 0 && (
                            <div className="hidden shrink-0 items-center gap-1 sm:flex">
                              {item.labels.map((label) => (
                                <span
                                  key={label}
                                  className={cn(
                                    "rounded-full border px-2 py-0.5 text-[11px] leading-none font-medium",
                                    LABEL_STYLES[label],
                                  )}
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Right slot: default attachment + timestamp, swapped on hover for 3 inline actions */}
                          <div className="relative flex w-[68px] shrink-0 items-center justify-end sm:w-[76px]">
                            <div className="flex items-center gap-1.5 transition-opacity duration-100 group-hover:opacity-0">
                              {item.hasAttachment && (
                                <Paperclip className="size-3.5 shrink-0 text-neutral-500" />
                              )}
                              {item.time && (
                                <span
                                  className={cn(
                                    "text-[12px] tabular-nums",
                                    item.unread
                                      ? "font-medium text-neutral-100"
                                      : "text-neutral-500",
                                  )}
                                >
                                  {item.time}
                                </span>
                              )}
                            </div>

                            {/* Hover inline quick actions */}
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center gap-0.5 opacity-0 transition-opacity duration-100 group-hover:pointer-events-auto group-hover:opacity-100">
                              <button
                                type="button"
                                title="Archive"
                                aria-label={`Archive ${item.subject}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeItems([item.id], "Archived");
                                }}
                                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/[0.1] hover:text-white"
                              >
                                <Archive className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                title={item.unread ? "Mark read" : "Mark unread"}
                                aria-label={item.unread ? "Mark read" : "Mark unread"}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleRead(item.id);
                                }}
                                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/[0.1] hover:text-white"
                              >
                                {item.unread ? (
                                  <MailOpen className="size-3.5" />
                                ) : (
                                  <Mail className="size-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                title="Delete"
                                aria-label={`Delete ${item.subject}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeItems([item.id], "Deleted");
                                }}
                                className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/[0.1] hover:text-red-300"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
