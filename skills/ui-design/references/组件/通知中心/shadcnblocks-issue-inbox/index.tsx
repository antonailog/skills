// 自建仿制：参考 https://www.shadcnblocks.com/block/inbox3，不是原作代码
// 还原说明：仿照 Shadcn Blocks Pro inbox3 的 Linear 风格左列表右详情议题收件箱。采用 @container/inbox 适配候选卡片宽度（>=520px 直接展示双栏分屏，窄屏自动切为列表/详情切换）；所有菜单和筛选弹层均框内非模态渲染，避免与候选页其他 Demo 冲突。

import * as React from "react";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Circle,
  Inbox,
  MailOpen,
  MoreHorizontal,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Switch } from "@/ui/switch";
import {
  INITIAL_NOTIFICATIONS,
  type InboxNotification,
  type IssueStatus,
  type SortOrder,
} from "./data";
import { ActorAvatar, StatusIcon } from "./icons";

const STATUS_OPTIONS: { value: IssueStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "review", label: "Review" },
  { value: "todo", label: "Todo" },
  { value: "backlog", label: "Backlog" },
  { value: "done", label: "Done" },
];

const ORDER_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "unread-first", label: "Unread" },
  { value: "oldest", label: "Oldest" },
];

export default function ShadcnblocksIssueInboxDemo() {
  const [items, setItems] = React.useState<InboxNotification[]>(
    INITIAL_NOTIFICATIONS,
  );
  // Default select RFC-103 ("notif-4") just like the reference screenshot
  const [selectedId, setSelectedId] = React.useState<string | null>("notif-4");
  const [mobilePane, setMobilePane] = React.useState<"list" | "detail">("list");

  // Display & filter state
  const [unreadOnly, setUnreadOnly] = React.useState(false);
  const [showAvatars, setShowAvatars] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<IssueStatus | "all">(
    "all",
  );
  const [sortOrder, setSortOrder] = React.useState<SortOrder>("newest");

  // Box-scoped non-modal popovers (avoid Radix Dialog/Portal escaping the card)
  const [openPopover, setOpenPopover] = React.useState<
    "more" | "display" | null
  >(null);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!openPopover) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-inbox-popover]")) return;
      if (target.closest("[data-inbox-trigger]")) return;
      setOpenPopover(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenPopover(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openPopover]);

  const unreadCount = React.useMemo(
    () => items.filter((n) => n.unread).length,
    [items],
  );

  const visibleItems = React.useMemo(() => {
    let list = items;
    if (unreadOnly) {
      list = list.filter((n) => n.unread);
    }
    if (statusFilter !== "all") {
      list = list.filter((n) => n.status === statusFilter);
    }
    const sorted = [...list];
    if (sortOrder === "oldest") {
      sorted.sort((a, b) => b.hoursAgo - a.hoursAgo);
    } else if (sortOrder === "unread-first") {
      sorted.sort((a, b) => {
        if (a.unread !== b.unread) return a.unread ? -1 : 1;
        return a.hoursAgo - b.hoursAgo;
      });
    } else {
      // Preserve initial timeline ordering (matches reference list order)
      const orderMap = new Map(items.map((item, idx) => [item.id, idx]));
      sorted.sort(
        (a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0),
      );
    }
    return sorted;
  }, [items, unreadOnly, statusFilter, sortOrder]);

  // Keep selection valid when filters or deletions remove the selected row
  const activeItem = React.useMemo(() => {
    if (selectedId) {
      const found = visibleItems.find((n) => n.id === selectedId);
      if (found) return found;
    }
    return visibleItems[0] ?? null;
  }, [visibleItems, selectedId]);

  const hasCustomFilters =
    unreadOnly || statusFilter !== "all" || sortOrder !== "newest" || !showAvatars;

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n)),
    );
  };

  const markAllAsRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
    setOpenPopover(null);
  };

  const deleteReadNotifications = () => {
    setItems((prev) => prev.filter((n) => n.unread));
    setOpenPopover(null);
  };

  const deleteAllNotifications = () => {
    setItems([]);
    setSelectedId(null);
    setOpenPopover(null);
  };

  const resetDemo = () => {
    setItems(INITIAL_NOTIFICATIONS);
    setSelectedId("notif-4");
    setUnreadOnly(false);
    setStatusFilter("all");
    setSortOrder("newest");
    setShowAvatars(true);
    setMobilePane("list");
    setOpenPopover(null);
  };

  const resetFilters = () => {
    setUnreadOnly(false);
    setStatusFilter("all");
    setSortOrder("newest");
    setShowAvatars(true);
  };

  const handleSelectRow = (id: string) => {
    setSelectedId(id);
    setMobilePane("detail");
  };

  return (
    <div
      ref={rootRef}
      className="@container/inbox relative h-[560px] w-full overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.03)]"
    >
      <div className="grid h-full grid-cols-1 @[520px]/inbox:grid-cols-[248px_minmax(0,1fr)] @[760px]/inbox:grid-cols-[316px_minmax(0,1fr)] @[980px]/inbox:grid-cols-[376px_minmax(0,1fr)]">
        {/* LEFT PANE: Inbox list */}
        <section
          aria-label="Inbox notifications"
          className={cn(
            "relative flex min-h-0 flex-col border-border @[520px]/inbox:border-r",
            mobilePane === "detail" && "hidden @[520px]/inbox:flex",
          )}
        >
          {/* Left Header */}
          <header className="relative flex h-12 shrink-0 items-center justify-between border-b border-border px-3.5">
            <div className="flex items-center gap-1">
              <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                Inbox
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                data-inbox-trigger="more"
                aria-label="Inbox actions"
                aria-expanded={openPopover === "more"}
                onClick={() =>
                  setOpenPopover((cur) => (cur === "more" ? null : "more"))
                }
                className={cn(
                  "ml-0.5 size-6 cursor-pointer text-muted-foreground hover:text-foreground",
                  openPopover === "more" && "bg-accent text-foreground",
                )}
              >
                <MoreHorizontal className="size-3.5" />
              </Button>
            </div>

            <div className="flex items-center gap-0.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Mark all as read"
                title={
                  unreadCount > 0
                    ? `Mark all ${unreadCount} as read`
                    : "All notifications read"
                }
                disabled={unreadCount === 0}
                onClick={markAllAsRead}
                className="size-7 cursor-pointer text-muted-foreground hover:text-foreground disabled:opacity-40"
              >
                <CheckCheck className="size-4" />
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                data-inbox-trigger="display"
                aria-label="Display and filter options"
                aria-expanded={openPopover === "display"}
                title="Display & filters"
                onClick={() =>
                  setOpenPopover((cur) =>
                    cur === "display" ? null : "display",
                  )
                }
                className={cn(
                  "relative size-7 cursor-pointer text-muted-foreground hover:text-foreground",
                  openPopover === "display" && "bg-accent text-foreground",
                )}
              >
                <SlidersHorizontal className="size-3.5" />
                {hasCustomFilters && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 size-1.5 rounded-full bg-foreground"
                  />
                )}
              </Button>
            </div>

            {/* More Actions Dropdown (box-scoped) */}
            <AnimatePresence>
              {openPopover === "more" && (
                <motion.div
                  data-inbox-popover="more"
                  role="menu"
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.12 }}
                  className="absolute top-11 left-3 z-30 w-52 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
                >
                  <button
                    type="button"
                    role="menuitem"
                    disabled={unreadCount === 0}
                    onClick={markAllAsRead}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-45"
                  >
                    <CheckCheck className="size-3.5 text-muted-foreground" />
                    <span className="flex-1">Mark all as read</span>
                    {unreadCount > 0 && (
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={items.every((n) => n.unread)}
                    onClick={deleteReadNotifications}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-45"
                  >
                    <MailOpen className="size-3.5 text-muted-foreground" />
                    <span>Delete read notifications</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={items.length === 0}
                    onClick={deleteAllNotifications}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:pointer-events-none disabled:opacity-45"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete all notifications</span>
                  </button>
                  <div className="my-1 h-px bg-border" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={resetDemo}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <RotateCcw className="size-3.5" />
                    <span>Reset demo inbox</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Display & Filter Popover (box-scoped) */}
            <AnimatePresence>
              {openPopover === "display" && (
                <motion.div
                  data-inbox-popover="display"
                  role="dialog"
                  aria-label="Display options"
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.12 }}
                  className="absolute top-11 left-2.5 z-30 w-[236px] rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-md @[760px]/inbox:right-2.5 @[760px]/inbox:left-auto @[760px]/inbox:w-60"
                >
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-xs font-semibold text-foreground">
                      Display & filters
                    </span>
                    {hasCustomFilters && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="cursor-pointer text-[11px] font-medium text-muted-foreground hover:text-foreground"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  {/* Ordering */}
                  <div className="space-y-1.5 border-t border-border pt-2.5">
                    <div className="text-[11px] font-medium text-muted-foreground">
                      Ordering
                    </div>
                    <div className="grid grid-cols-3 gap-1 rounded-md bg-muted p-0.5">
                      {ORDER_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSortOrder(opt.value)}
                          className={cn(
                            "cursor-pointer rounded-sm px-1.5 py-1 text-[11px] font-medium transition-colors",
                            sortOrder === opt.value
                              ? "bg-background text-foreground shadow-2xs"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Status filter */}
                  <div className="mt-2.5 space-y-1.5">
                    <div className="text-[11px] font-medium text-muted-foreground">
                      Status
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setStatusFilter(opt.value)}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
                            statusFilter === opt.value
                              ? "border-foreground/20 bg-foreground text-background"
                              : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                          )}
                        >
                          {opt.value !== "all" && (
                            <StatusIcon
                              status={opt.value}
                              className={cn(
                                "size-3",
                                statusFilter === opt.value && "text-background",
                              )}
                            />
                          )}
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="mt-3 space-y-2 border-t border-border pt-2.5">
                    <label className="flex cursor-pointer items-center justify-between gap-2 text-xs text-foreground">
                      <span>Show unread only</span>
                      <Switch
                        size="sm"
                        checked={unreadOnly}
                        onCheckedChange={setUnreadOnly}
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between gap-2 text-xs text-foreground">
                      <span>Show avatars</span>
                      <Switch
                        size="sm"
                        checked={showAvatars}
                        onCheckedChange={setShowAvatars}
                      />
                    </label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          {/* Active Filter Strip (only visible when filtered) */}
          {(unreadOnly || statusFilter !== "all") && (
            <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-3.5 py-1.5 text-[11px] text-muted-foreground">
              <span className="truncate">
                {unreadOnly ? "Unread" : "All"}
                {statusFilter !== "all" ? ` · ${statusFilter}` : ""} (
                {visibleItems.length})
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="shrink-0 cursor-pointer font-medium text-foreground hover:underline"
              >
                Clear
              </button>
            </div>
          )}

          {/* Scrollable Notification Rows */}
          <div className="min-h-0 flex-1 overflow-y-auto px-1.5 py-1.5">
            {visibleItems.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                <div className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Inbox className="size-4" />
                </div>
                <p className="mt-2.5 text-xs font-medium text-foreground">
                  {items.length === 0
                    ? "Inbox is empty"
                    : "No matching notifications"}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {items.length === 0
                    ? "You've cleared all issue updates."
                    : "Try clearing filters to see all activity."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={items.length === 0 ? resetDemo : resetFilters}
                  className="mt-3 cursor-pointer"
                >
                  {items.length === 0 ? "Reset demo" : "Clear filters"}
                </Button>
              </div>
            ) : (
              <ul role="listbox" aria-label="Issue notifications" className="space-y-0.5">
                {visibleItems.map((item) => {
                  const isSelected = activeItem?.id === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectRow(item.id)}
                        className={cn(
                          "group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors",
                          isSelected
                            ? "bg-muted/90 dark:bg-muted/70"
                            : "hover:bg-muted/50",
                        )}
                      >
                        {showAvatars && (
                          <ActorAvatar
                            actorId={item.actorId}
                            name={item.actorName}
                            className="size-7.5"
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            {item.unread && (
                              <span
                                aria-label="Unread"
                                className="size-1.5 shrink-0 rounded-full bg-foreground"
                              />
                            )}
                            <span
                              className={cn(
                                "shrink-0 text-[12px] tabular-nums",
                                item.unread
                                  ? "font-medium text-muted-foreground"
                                  : "font-normal text-muted-foreground/75",
                              )}
                            >
                              {item.issueId}
                            </span>
                            <span
                              className={cn(
                                "min-w-0 flex-1 truncate text-[12.5px] leading-snug",
                                item.unread
                                  ? "font-semibold text-foreground"
                                  : "font-medium text-muted-foreground",
                              )}
                            >
                              {item.title}
                            </span>
                          </div>
                          <p
                            className={cn(
                              "mt-0.5 truncate text-[12px] leading-snug",
                              item.unread
                                ? "text-muted-foreground"
                                : "text-muted-foreground/70",
                            )}
                          >
                            {item.snippet}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end justify-between self-stretch py-0.5 pl-1">
                          <StatusIcon status={item.status} className="size-3.5" />
                          <span className="text-[11px] leading-none text-muted-foreground/80 tabular-nums">
                            {item.timeLabel}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* RIGHT PANE: Issue detail reader */}
        <section
          aria-label="Issue notification details"
          className={cn(
            "flex min-h-0 flex-col bg-background",
            mobilePane === "list" && "hidden @[520px]/inbox:flex",
          )}
        >
          {/* Right Header */}
          <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-4 @[760px]/inbox:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Back to inbox"
                onClick={() => setMobilePane("list")}
                className="size-7 cursor-pointer text-muted-foreground hover:text-foreground @[520px]/inbox:hidden"
              >
                <ArrowLeft className="size-4" />
              </Button>
              <span className="truncate text-[13px] font-medium text-foreground tabular-nums">
                {activeItem ? activeItem.issueId : "No issue selected"}
              </span>
            </div>

            {activeItem && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => toggleRead(activeItem.id)}
                className="h-7.5 cursor-pointer gap-1.5 rounded-md border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-2xs hover:bg-accent"
              >
                {activeItem.unread ? (
                  <>
                    <Check className="size-3.5" />
                    <span>Mark as read</span>
                  </>
                ) : (
                  <>
                    <Circle className="size-2.5 fill-foreground text-foreground" />
                    <span>Mark as unread</span>
                  </>
                )}
              </Button>
            )}
          </header>

          {/* Right Scrollable Detail Content */}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 @[760px]/inbox:px-8 @[760px]/inbox:py-7">
            {activeItem ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={activeItem.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="max-w-[600px]"
                >
                  {/* Metadata breadcrumb */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground/90 tabular-nums">
                      {activeItem.issueId}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-foreground/80">
                      <StatusIcon status={activeItem.status} className="size-3.5" />
                      <span>{activeItem.statusLabel}</span>
                    </span>
                    <span aria-hidden="true" className="text-muted-foreground/50">
                      ·
                    </span>
                    <span>{activeItem.eventType}</span>
                    <span aria-hidden="true" className="text-muted-foreground/50">
                      ·
                    </span>
                    <span>
                      {activeItem.actorName} · {activeItem.timeLabel}
                    </span>
                  </div>

                  {/* Issue Heading */}
                  <h1 className="mt-3.5 text-xl font-semibold tracking-tight text-foreground @[760px]/inbox:text-[23px] @[760px]/inbox:leading-tight">
                    {activeItem.title}
                  </h1>

                  {/* Workspace Context Subtitle */}
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {activeItem.workspaceContext}
                  </p>

                  {/* Lead Paragraph */}
                  <p className="mt-4 text-[13.5px] leading-relaxed text-foreground/90">
                    {activeItem.lead}
                  </p>

                  {/* Structured Sections */}
                  <div className="mt-6 space-y-6">
                    {activeItem.sections.map((section) => (
                      <section key={section.heading}>
                        <h3 className="text-[14px] font-semibold tracking-tight text-foreground">
                          {section.heading}
                        </h3>
                        <ul className="mt-2.5 space-y-3.5">
                          {section.items.map((bullet) => (
                            <li
                              key={bullet.title}
                              className="relative pl-4"
                            >
                              <span
                                aria-hidden="true"
                                className="absolute top-[7px] left-0.5 size-1 rounded-full bg-foreground/65"
                              />
                              <div className="text-[13.5px] leading-snug font-medium text-foreground">
                                {bullet.title}
                              </div>
                              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                                {bullet.body}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </motion.article>
              </AnimatePresence>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Inbox className="size-4" />
                </div>
                <p className="mt-3 text-sm font-medium text-foreground">
                  No notification selected
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Select an issue update from the inbox or reset the demo list.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
