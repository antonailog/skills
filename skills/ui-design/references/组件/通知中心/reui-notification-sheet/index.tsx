// 自建仿制：参考 https://reui.io/blocks/application/sheet/sheet-7，不是原作代码
// 实现说明：按原站 sheet-7 实拍与交互观察自建悬浮右侧富内容通知面板，用容器内 absolute 遮罩与侧滑面板替代全局 Radix Dialog 避免候选页多 Demo 抢 Esc；还原 @提及、行内 Approve/Review 审批与 Priority High 分段徽章、可下载 PDF 附件卡片、Due Tomorrow 任务卡、叠层头像、评分星级、会议邀请与支付记录。

import { useState } from "react";
import {
  Bell,
  Calendar,
  Check,
  CheckCheck,
  CircleCheck,
  CreditCard,
  Download,
  Link2,
  Paperclip,
  RotateCcw,
  Smile,
  Star,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

type ActionOutcome = "pending" | "approved" | "reviewing" | "joined" | "accepted" | "declined";

interface RichAvatarProps {
  initials: string;
  bg: string;
  fg: string;
  className?: string;
}

function RichAvatar({ initials, bg, fg, className }: RichAvatarProps) {
  return (
    <span
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold tracking-tight select-none",
        bg,
        fg,
        className,
      )}
    >
      {initials}
    </span>
  );
}

function SplitTag({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass: string;
}) {
  return (
    <span className="inline-flex items-center overflow-hidden rounded-md border border-neutral-200/90 bg-white text-[11px] leading-none dark:border-neutral-700/80 dark:bg-neutral-900">
      <span className="px-1.5 py-1 font-normal text-neutral-500 dark:text-neutral-400">
        {label}
      </span>
      <span className={cn("border-l border-neutral-200/90 px-1.5 py-1 font-medium dark:border-neutral-700/80", valueClass)}>
        {value}
      </span>
    </span>
  );
}

export default function ReuiNotificationSheetDemo() {
  const [open, setOpen] = useState(true);
  const [unreadIds, setUnreadIds] = useState<string[]>(["approval", "shared", "task"]);
  const [approvalStatus, setApprovalStatus] = useState<ActionOutcome>("pending");
  const [eventStatus, setEventStatus] = useState<ActionOutcome>("pending");
  const [inviteStatus, setInviteStatus] = useState<ActionOutcome>("pending");
  const [downloaded, setDownloaded] = useState(false);

  const unreadCount = unreadIds.length;
  const isModified =
    unreadCount !== 3 ||
    approvalStatus !== "pending" ||
    eventStatus !== "pending" ||
    inviteStatus !== "pending" ||
    downloaded;

  const markRead = (id: string) => {
    setUnreadIds((prev) => prev.filter((item) => item !== id));
  };

  const markAllRead = () => {
    setUnreadIds([]);
  };

  const resetDemo = () => {
    setUnreadIds(["approval", "shared", "task"]);
    setApprovalStatus("pending");
    setEventStatus("pending");
    setInviteStatus("pending");
    setDownloaded(false);
    setOpen(true);
  };

  const handleDownload = () => {
    setDownloaded(true);
    markRead("shared");
    window.setTimeout(() => setDownloaded(false), 1800);
  };

  const isUnread = (id: string) => unreadIds.includes(id);

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100/75 dark:border-neutral-800 dark:bg-neutral-900/80">
      {/* Background canvas with centered trigger button (blurs when sheet is open, matching ReUI preview) */}
      <div
        className={cn(
          "flex size-full flex-col items-center justify-center gap-3 p-6 transition-all duration-200",
          open ? "scale-[0.99] blur-[2px]" : "blur-0",
        )}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-[13.5px] font-medium text-neutral-800 shadow-xs transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
        >
          <Bell className="size-4 text-neutral-500 dark:text-neutral-400" />
          Open notifications
          {unreadCount > 0 && (
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-neutral-950 text-[11px] font-semibold text-white tabular-nums dark:bg-white dark:text-neutral-950">
              {unreadCount}
            </span>
          )}
        </button>
        <p className="text-[12px] text-neutral-500 dark:text-neutral-400">
          Click to reopen the floating notification sheet
        </p>
      </div>

      {/* Backdrop overlay inside container */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/[0.06] dark:bg-black/45"
          />
        )}
      </AnimatePresence>

      {/* Floating right-anchored sheet */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.aside
            key="sheet"
            aria-label="Notifications"
            initial={{ x: "105%", opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "105%", opacity: 0.5 }}
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
            className="absolute top-2.5 right-2.5 bottom-2.5 flex w-[min(368px,calc(100%-20px))] flex-col overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-[0_18px_48px_rgb(0_0_0/0.12)] dark:border-neutral-800 dark:bg-neutral-950 dark:shadow-[0_20px_56px_rgb(0_0_0/0.55)]"
          >
            {/* Sheet header */}
            <div className="flex shrink-0 items-center justify-between border-b border-neutral-100 px-4 py-3 dark:border-neutral-800/80">
              <div className="flex items-center gap-2">
                <h4 className="text-[14px] font-semibold tracking-[-0.01em] text-neutral-950 dark:text-neutral-50">
                  Notifications
                </h4>
                {unreadCount > 0 && (
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-neutral-950 px-1.5 text-[10.5px] font-semibold text-white tabular-nums dark:bg-white dark:text-neutral-950">
                    {unreadCount}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-0.5">
                {isModified && (
                  <button
                    type="button"
                    onClick={resetDemo}
                    title="Reset demo"
                    aria-label="Reset demo"
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={markAllRead}
                  disabled={unreadCount === 0}
                  title="Mark all as read"
                  aria-label="Mark all as read"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-35 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                >
                  <CheckCheck className="size-4 stroke-[1.8]" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  title="Close notifications"
                  aria-label="Dismiss notifications"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                >
                  <X className="size-4 stroke-[1.8]" />
                </button>
              </div>
            </div>

            {/* Rich heterogeneous activity feed */}
            <div className="flex-1 divide-y divide-neutral-100 overflow-y-auto dark:divide-neutral-800/80">
              {/* 1. Mention */}
              <div className="flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50">
                <div className="flex w-7 shrink-0 items-center justify-end pt-0.5">
                  <RichAvatar
                    initials="SS"
                    bg="bg-rose-100 dark:bg-rose-950"
                    fg="text-rose-700 dark:text-rose-300"
                    className="size-5"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-[1.4] text-neutral-900 dark:text-neutral-100">
                    <span className="font-medium text-neutral-500 dark:text-neutral-400">
                      @sarah_smith
                    </span>{" "}
                    <span className="font-medium">mentioned you in</span>{" "}
                    <span className="font-medium text-neutral-500 dark:text-neutral-400">
                      #PR-1024
                    </span>
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.4] text-neutral-500 dark:text-neutral-400">
                    &ldquo;Can you review the changes?&rdquo;
                  </p>
                  <p className="mt-1.5 text-[11.5px] text-neutral-400 dark:text-neutral-500">
                    2m ago
                  </p>
                </div>
              </div>

              {/* 2. Pending approval (Unread + inline Approve/Review + Priority High) */}
              <div
                onClick={() => markRead("approval")}
                className="flex cursor-pointer items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50"
              >
                <div className="flex w-7 shrink-0 items-center justify-end gap-1.5 pt-0.5">
                  {isUnread("approval") && (
                    <span className="size-[5px] shrink-0 rounded-full bg-neutral-950 dark:bg-white" />
                  )}
                  <CircleCheck className="size-[17px] shrink-0 text-amber-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                    Pending approval
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.45] text-neutral-500 dark:text-neutral-400">
                    Design System v2.0 release requires your approval before deployment.
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    {approvalStatus === "pending" ? (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setApprovalStatus("approved");
                            markRead("approval");
                          }}
                          className="cursor-pointer rounded-md bg-neutral-950 px-2.5 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setApprovalStatus("reviewing");
                            markRead("approval");
                          }}
                          className="cursor-pointer rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                        >
                          Review
                        </button>
                      </>
                    ) : (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11.5px] font-medium",
                          approvalStatus === "approved"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
                        )}
                      >
                        <Check className="size-3" />
                        {approvalStatus === "approved" ? "Approved" : "Marked for review"}
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="text-[11.5px] text-neutral-400 dark:text-neutral-500">
                      5m ago
                    </span>
                    <SplitTag
                      label="Priority"
                      value="High"
                      valueClass="text-amber-600 dark:text-amber-400"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Shared PDF Attachment (Unread) */}
              <div
                onClick={() => markRead("shared")}
                className="flex cursor-pointer items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50"
              >
                <div className="flex w-7 shrink-0 items-center justify-end gap-1.5 pt-0.5">
                  {isUnread("shared") && (
                    <span className="size-[5px] shrink-0 rounded-full bg-neutral-950 dark:bg-white" />
                  )}
                  <RichAvatar
                    initials="MV"
                    bg="bg-sky-100 dark:bg-sky-950"
                    fg="text-sky-700 dark:text-sky-300"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-[1.4] text-neutral-950 dark:text-neutral-50">
                    <span className="font-medium text-neutral-500 dark:text-neutral-400">
                      @maverick
                    </span>{" "}
                    <span className="font-medium">shared</span>
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    Project Timeline
                  </p>
                  <div className="mt-2 inline-flex max-w-full items-center overflow-hidden rounded-lg border border-neutral-200/90 bg-white shadow-2xs dark:border-neutral-700 dark:bg-neutral-900">
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12px]">
                      <Paperclip className="size-3.5 shrink-0 text-neutral-500" />
                      <span className="truncate font-medium text-neutral-800 dark:text-neutral-100">
                        project-plan.pdf
                      </span>
                      <span className="shrink-0 text-neutral-400">(2mb)</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload();
                      }}
                      aria-label="Download attachment"
                      className="flex cursor-pointer items-center justify-center border-l border-neutral-200/90 px-2 py-1.5 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      {downloaded ? (
                        <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Download className="size-3.5" />
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-[11.5px] text-neutral-400 dark:text-neutral-500">
                    15m ago
                  </p>
                </div>
              </div>

              {/* 4. Task assigned (Unread + Due Tomorrow) */}
              <div
                onClick={() => markRead("task")}
                className="flex cursor-pointer items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50"
              >
                <div className="flex w-7 shrink-0 items-center justify-end gap-1.5 pt-0.5">
                  {isUnread("task") && (
                    <span className="size-[5px] shrink-0 rounded-full bg-neutral-950 dark:bg-white" />
                  )}
                  <CircleCheck className="size-[17px] shrink-0 text-violet-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                    Task assigned to you
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.45] text-neutral-500 dark:text-neutral-400">
                    Implement user authentication flow for the mobile app.
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[11.5px] text-neutral-400 dark:text-neutral-500">
                      30m ago
                    </span>
                    <SplitTag
                      label="Due"
                      value="Tomorrow"
                      valueClass="text-red-600 dark:text-red-400"
                    />
                  </div>
                </div>
              </div>

              {/* 5. 4 people joined workspace (overlapping avatars) */}
              <div className="flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50">
                <div className="flex w-7 shrink-0 items-center justify-end pt-0.5">
                  <Users className="size-[16px] shrink-0 text-emerald-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                    4 people joined your workspace
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.45] text-neutral-500 dark:text-neutral-400">
                    Sarah, Mike, Emma and James just joined ReUI Pro.
                  </p>
                  <div className="mt-2 flex items-center -space-x-1.5">
                    <RichAvatar
                      initials="S"
                      bg="bg-rose-200 dark:bg-rose-900"
                      fg="text-rose-800 dark:text-rose-200"
                      className="size-6 ring-2 ring-white dark:ring-neutral-950"
                    />
                    <RichAvatar
                      initials="M"
                      bg="bg-amber-200 dark:bg-amber-900"
                      fg="text-amber-800 dark:text-amber-200"
                      className="size-6 ring-2 ring-white dark:ring-neutral-950"
                    />
                    <RichAvatar
                      initials="E"
                      bg="bg-sky-200 dark:bg-sky-900"
                      fg="text-sky-800 dark:text-sky-200"
                      className="size-6 ring-2 ring-white dark:ring-neutral-950"
                    />
                    <span className="inline-flex size-6 items-center justify-center rounded-full bg-neutral-100 text-[10px] font-medium text-neutral-600 ring-2 ring-white dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-950">
                      +1
                    </span>
                  </div>
                  <p className="mt-2 text-[11.5px] text-neutral-400 dark:text-neutral-500">
                    45m ago
                  </p>
                </div>
              </div>

              {/* 6. Reactions on comment */}
              <div className="flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50">
                <div className="flex w-7 shrink-0 items-center justify-end pt-0.5">
                  <Smile className="size-[16px] shrink-0 text-violet-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                      Reactions on your comment
                    </p>
                    <span className="rounded-md border border-neutral-200 px-1.5 py-0.5 text-[10.5px] font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-300">
                      +5
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-[1.45] text-neutral-500 dark:text-neutral-400">
                    Sarah and 2 others reacted to your comment in #design-system.
                  </p>
                  <div className="mt-2 flex items-center -space-x-1.5">
                    <RichAvatar
                      initials="S"
                      bg="bg-rose-200 dark:bg-rose-900"
                      fg="text-rose-800 dark:text-rose-200"
                      className="size-5 ring-2 ring-white dark:ring-neutral-950"
                    />
                    <RichAvatar
                      initials="D"
                      bg="bg-indigo-200 dark:bg-indigo-900"
                      fg="text-indigo-800 dark:text-indigo-200"
                      className="size-5 ring-2 ring-white dark:ring-neutral-950"
                    />
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-neutral-100 text-[9.5px] font-medium text-neutral-600 ring-2 ring-white dark:bg-neutral-800 dark:text-neutral-300 dark:ring-neutral-950">
                      +1
                    </span>
                  </div>
                  <p className="mt-2 text-[11.5px] text-neutral-400 dark:text-neutral-500">
                    1h ago
                  </p>
                </div>
              </div>

              {/* 7. New review received with star rating */}
              <div className="flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50">
                <div className="flex w-7 shrink-0 items-center justify-end pt-0.5">
                  <RichAvatar
                    initials="EM"
                    bg="bg-violet-100 dark:bg-violet-950"
                    fg="text-violet-700 dark:text-violet-300"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-[1.4] text-neutral-950 dark:text-neutral-50">
                    <span className="font-medium text-neutral-500 dark:text-neutral-400">
                      @emma
                    </span>{" "}
                    <span className="font-medium">New review received</span>
                  </p>
                  <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    Emma left a review on Design System v2.0.
                  </p>
                  <div className="mt-1.5 flex items-center gap-0.5" aria-label="4 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "size-3.5",
                          star <= 4
                            ? "fill-amber-400 text-amber-400"
                            : "text-neutral-300 dark:text-neutral-600",
                        )}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-[11.5px] text-neutral-400 dark:text-neutral-500">
                    2h ago
                  </p>
                </div>
              </div>

              {/* 8. Upcoming event reminder */}
              <div className="flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50">
                <div className="flex w-7 shrink-0 items-center justify-end pt-0.5">
                  <Calendar className="size-[16px] shrink-0 text-violet-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                    Upcoming event reminder
                  </p>
                  <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    Design system review with the product team.
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-neutral-200/80 bg-neutral-50 px-2 py-1 text-[11.5px] dark:border-neutral-800 dark:bg-neutral-900">
                    <Calendar className="size-3 text-neutral-400" />
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">
                      Mar 3, 2026
                    </span>
                    <span className="text-neutral-400">10:00 - 11:00 AM</span>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    {eventStatus === "pending" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setEventStatus("joined")}
                          className="cursor-pointer rounded-md bg-neutral-950 px-2.5 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                        >
                          Join
                        </button>
                        <button
                          type="button"
                          onClick={() => setEventStatus("declined")}
                          className="cursor-pointer rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          Decline
                        </button>
                      </>
                    ) : (
                      <span className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
                        {eventStatus === "joined" ? "Joined meeting" : "Declined invite"}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[11.5px] text-neutral-400 dark:text-neutral-500">
                      3h ago
                    </span>
                    <SplitTag
                      label="Where"
                      value="Google Meet"
                      valueClass="text-violet-600 dark:text-violet-400"
                    />
                  </div>
                </div>
              </div>

              {/* 9. Team Invitation */}
              <div className="flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50">
                <div className="flex w-7 shrink-0 items-center justify-end pt-0.5">
                  <UserPlus className="size-[16px] shrink-0 text-violet-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                    Team Invitation
                  </p>
                  <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    Alex invited you to join ReUI Pro.
                  </p>
                  <div className="mt-2 flex items-center gap-1.5">
                    {inviteStatus === "pending" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setInviteStatus("accepted")}
                          className="cursor-pointer rounded-md bg-neutral-950 px-2.5 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => setInviteStatus("declined")}
                          className="cursor-pointer rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                        >
                          Decline
                        </button>
                      </>
                    ) : (
                      <span className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
                        {inviteStatus === "accepted" ? "Invitation accepted" : "Invitation declined"}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-[11.5px] text-neutral-400 dark:text-neutral-500">
                    1h ago
                  </p>
                </div>
              </div>

              {/* 10. Slack connected */}
              <div className="flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50">
                <div className="flex w-7 shrink-0 items-center justify-end pt-0.5">
                  <Link2 className="size-[16px] shrink-0 text-emerald-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                    Slack connected
                  </p>
                  <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    Your Slack workspace is now synced with notifications.
                  </p>
                  <p className="mt-1.5 text-[11.5px] text-neutral-400 dark:text-neutral-500">
                    2h ago
                  </p>
                </div>
              </div>

              {/* 11. Payment processed */}
              <div className="flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-900/50">
                <div className="flex w-7 shrink-0 items-center justify-end pt-0.5">
                  <CreditCard className="size-[16px] shrink-0 text-violet-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-medium text-neutral-950 dark:text-neutral-50">
                      Payment processed
                    </p>
                    <span className="rounded-md border border-neutral-200 px-1.5 py-0.5 text-[10.5px] font-medium text-neutral-600 tabular-nums dark:border-neutral-700 dark:text-neutral-300">
                      $49.00
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    Your monthly subscription was renewed.
                  </p>
                  <p className="mt-1.5 text-[11.5px] text-neutral-400 dark:text-neutral-500">
                    3h ago
                  </p>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
