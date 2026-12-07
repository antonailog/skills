import type { ReactNode } from "react";
import { Check, Copy, Loader2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

export type EmptyStateSize = "default" | "compact";

export interface EmptyStatePanelProps {
  title: string;
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** 带顶栏的 SaaS 区块容器卡片（对应 Beamline 的每张实景面板） */
export function EmptyStatePanel({
  title,
  headerRight,
  children,
  className,
  bodyClassName,
}: EmptyStatePanelProps) {
  return (
    <section
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/[0.08] dark:bg-[#111113] dark:shadow-none",
        className,
      )}
    >
      <header className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-neutral-100 px-3.5 dark:border-white/[0.06]">
        <h3 className="truncate text-[12.5px] font-medium tracking-[-0.01em] text-neutral-800 dark:text-neutral-200">
          {title}
        </h3>
        {headerRight && (
          <div className="flex shrink-0 items-center gap-2">{headerRight}</div>
        )}
      </header>
      <div
        className={cn(
          "flex flex-1 flex-col items-center justify-center px-4 py-6",
          bodyClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** 空状态视觉锚点：标准尺寸带虚线外环 + 质感圆角图标块；compact 为无虚线环的小圆徽章 */
export function EmptyStateIcon({
  children,
  size = "default",
}: {
  children: ReactNode;
  size?: EmptyStateSize;
}) {
  if (size === "compact") {
    return (
      <div className="beamline-empty-states-icon-tile mb-3 flex size-9 items-center justify-center rounded-full border border-neutral-200/90 text-neutral-500 dark:border-white/[0.1] dark:text-neutral-400">
        {children}
      </div>
    );
  }

  return (
    <div className="mb-3.5 rounded-[15px] border border-dashed border-neutral-300/90 p-1.5 dark:border-white/[0.12]">
      <div className="beamline-empty-states-icon-tile flex size-10 items-center justify-center rounded-[10px] border border-neutral-200/90 text-neutral-600 dark:border-white/[0.1] dark:text-neutral-300">
        {children}
      </div>
    </div>
  );
}

export interface EmptyStateViewProps {
  icon: ReactNode;
  title: string;
  description: string;
  size?: EmptyStateSize;
  extra?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  status?: {
    tone: "error" | "success" | "muted";
    text: string;
    detail?: string;
  } | null;
}

/** 通用空状态主体结构：图标 → 标题 → 说明 → 附加区（筛选芯片等）→ 主次动作 → 底部元信息/反馈 */
export function EmptyStateView({
  icon,
  title,
  description,
  size = "default",
  extra,
  actions,
  footer,
  status,
}: EmptyStateViewProps) {
  const isCompact = size === "compact";

  return (
    <div className="flex w-full max-w-[290px] flex-col items-center text-center">
      <EmptyStateIcon size={size}>{icon}</EmptyStateIcon>
      <h4
        className={cn(
          "font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100",
          isCompact ? "text-[13px] leading-5" : "text-[14px] leading-5",
        )}
      >
        {title}
      </h4>
      <p
        className={cn(
          "mt-1 text-neutral-500 dark:text-neutral-400",
          isCompact ? "text-[11.5px] leading-[1.45]" : "text-[12px] leading-[1.5]",
        )}
      >
        {description}
      </p>

      {extra && <div className="mt-3.5 w-full">{extra}</div>}

      {actions && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-center gap-2",
            isCompact ? "mt-3" : "mt-4",
          )}
        >
          {actions}
        </div>
      )}

      {footer && <div className="mt-3.5">{footer}</div>}

      <AnimatePresence mode="wait">
        {status && (
          <motion.div
            key={status.text + (status.detail ?? "")}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.16 }}
            role="status"
            aria-live="polite"
            className="mt-2.5 flex flex-col items-center gap-1"
          >
            <p
              className={cn(
                "text-[11.5px] font-medium",
                status.tone === "error" && "text-red-600 dark:text-red-400",
                status.tone === "success" && "text-emerald-600 dark:text-emerald-400",
                status.tone === "muted" && "text-neutral-500 dark:text-neutral-400",
              )}
            >
              {status.text}
            </p>
            {status.detail && (
              <span className="font-mono text-[10.5px] text-neutral-400 dark:text-neutral-500">
                {status.detail}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** 统一主/次/弱态按钮（严格匹配 Prism 质感） */
export function EmptyStateButton({
  variant = "primary",
  loading = false,
  reloadingShimmer = false,
  disabled,
  className,
  children,
  onClick,
}: {
  variant?: "primary" | "ghost" | "subtle";
  loading?: boolean;
  reloadingShimmer?: boolean;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap transition-[transform,opacity,background-color,color,border-color] duration-150 active:scale-[0.98] disabled:cursor-default disabled:active:scale-100",
        variant === "primary" &&
          "beamline-empty-states-btn-primary h-8 px-3 text-white dark:text-neutral-950",
        variant === "subtle" &&
          "h-8 border border-neutral-200 bg-neutral-100/80 px-3 text-neutral-700 hover:bg-neutral-200/70 disabled:text-neutral-400 dark:border-white/[0.11] dark:bg-white/[0.05] dark:text-neutral-200 dark:hover:bg-white/[0.09] dark:disabled:text-neutral-500",
        variant === "ghost" &&
          "h-8 px-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-neutral-100",
        reloadingShimmer && "beamline-empty-states-reloading-btn",
        className,
      )}
    >
      {loading && <Loader2 className="size-3.5 shrink-0 animate-spin opacity-80" />}
      {children}
    </button>
  );
}

export interface FilterChipItem {
  id: string;
  label: string;
}

/** 可逐个移除的筛选芯片组 */
export function FilterChipList({
  items,
  onRemove,
}: {
  items: FilterChipItem[];
  onRemove: (id: string) => void;
}) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <AnimatePresence initial={false}>
        {items.map((chip) => (
          <motion.button
            key={chip.id}
            type="button"
            layout
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.14 }}
            onClick={() => onRemove(chip.id)}
            aria-label={`Remove filter ${chip.label}`}
            className="beamline-empty-states-chip group inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200/90 px-2 py-1 text-[11.5px] leading-none font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:text-neutral-950 dark:border-white/[0.1] dark:text-neutral-200 dark:hover:border-white/[0.2] dark:hover:text-white"
          >
            <span>{chip.label}</span>
            <X className="size-3 text-neutral-400 transition-colors group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-200" />
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

/** 可复制 Error ID 行 */
export function ErrorIdRow({
  errorId,
  copied,
  onCopy,
}: {
  errorId: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 text-[11.5px]">
      <span className="text-neutral-400 dark:text-neutral-500">Error ID</span>
      <code className="rounded-md border border-neutral-200/80 bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-neutral-700 dark:border-white/[0.08] dark:bg-black/50 dark:text-neutral-300">
        {errorId}
      </code>
      <button
        type="button"
        onClick={onCopy}
        aria-label={copied ? "Copied error ID" : "Copy error ID"}
        title={copied ? "Copied" : "Copy error ID"}
        className={cn(
          "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border transition-colors",
          copied
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "border-transparent text-neutral-400 hover:border-neutral-200 hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-500 dark:hover:border-white/[0.1] dark:hover:bg-white/[0.06] dark:hover:text-neutral-200",
        )}
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  );
}

/** Inbox 顶栏的 Connected 开关 */
export function ConnectionSwitch({
  checked,
  onToggle,
}: {
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="inline-flex cursor-pointer items-center gap-2 text-[12px] font-medium text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
    >
      <span
        className={cn(
          "relative inline-flex h-[18px] w-8 shrink-0 items-center rounded-full border transition-colors duration-200",
          checked
            ? "border-neutral-900 bg-neutral-900 dark:border-white dark:bg-white"
            : "border-neutral-300 bg-neutral-200 dark:border-white/[0.12] dark:bg-white/[0.12]",
        )}
      >
        <span
          className={cn(
            "pointer-events-none block size-3.5 rounded-full shadow-xs transition-transform duration-200",
            checked
              ? "translate-x-[15px] bg-white dark:bg-neutral-950"
              : "translate-x-[1px] bg-white dark:bg-neutral-300",
          )}
        />
      </span>
      <span>Connected</span>
    </button>
  );
}

/** 对应 Revenue by plan 的断电/断联方框闪电图标 */
export function BrokenSignalIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-[18px]", className)}
    >
      <rect x="3" y="4.5" width="14" height="11" rx="2.5" />
      <path d="M10.75 7.25 8.5 10.25h3l-2.25 2.5" />
    </svg>
  );
}
