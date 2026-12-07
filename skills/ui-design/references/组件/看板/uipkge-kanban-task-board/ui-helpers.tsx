import * as React from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import {
  formatDueDate,
  getDueStatus,
  getInitials,
  priorityConfig,
} from "./useKanban";

export function TagBadge({
  label,
  color,
  className,
}: {
  label: string;
  color: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        color,
        className,
      )}
    >
      {label}
    </span>
  );
}

export function PriorityBadge({
  priority,
  iconSize = "size-3.5",
  className,
}: {
  priority: string;
  iconSize?: string;
  className?: string;
}) {
  const config = priorityConfig[priority];
  if (!config) return null;
  const Icon = config.icon;
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Icon className={cn(iconSize, config.class)} />
      <span className={cn("text-xs font-semibold", config.class)}>
        {config.label}
      </span>
    </div>
  );
}

export function SubtaskProgress({
  done,
  total,
  className,
}: {
  done: number;
  total: number;
  className?: string;
}) {
  if (total <= 0) return null;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const isComplete = done === total && total > 0;
  return (
    <div className={className}>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {isComplete && (
            <CheckCircle2 className="mr-0.5 inline size-3 text-emerald-500" />
          )}
          {done}/{total} subtasks
        </span>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {percent}%
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-[width,background-color] duration-500",
            isComplete ? "bg-emerald-500" : "bg-primary",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function DueDateBadge({
  dueDate,
  variant,
  className,
}: {
  dueDate: string;
  variant?: "chip" | "inline";
  className?: string;
}) {
  const status = getDueStatus(dueDate);
  const formatted = formatDueDate(dueDate);

  const chipClasses =
    status === "overdue"
      ? "bg-destructive/10 text-destructive"
      : status === "soon"
        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
        : "bg-muted text-muted-foreground";

  const inlineClasses =
    status === "overdue"
      ? "text-destructive"
      : status === "soon"
        ? "text-amber-600 dark:text-amber-400"
        : "text-foreground";

  if (variant === "chip") {
    return (
      <div
        className={cn(
          "flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium",
          chipClasses,
          className,
        )}
      >
        <Clock className="size-3" />
        {formatted}
      </div>
    );
  }

  return (
    <p
      className={cn(
        "flex items-center gap-1 text-sm leading-tight font-medium",
        inlineClasses,
        className,
      )}
    >
      <Clock className="size-3" />
      {formatted}
    </p>
  );
}

const userAvatarSizeMap = {
  xs: { avatar: "size-6", text: "text-[10px]" },
  sm: { avatar: "size-7", text: "text-xs" },
  md: { avatar: "size-8", text: "text-xs" },
};

export function UserAvatar({
  name,
  color,
  size = "sm",
  className,
}: {
  name: string;
  color: string;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  return (
    <Avatar
      className={cn(userAvatarSizeMap[size].avatar, "shrink-0", className)}
    >
      <AvatarFallback
        className={cn(userAvatarSizeMap[size].text, "font-bold", color)}
      >
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function PageHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("flex flex-col gap-1", className)}>{children}</div>;
}

export function PageHeaderHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div>
      <h2 className="text-base leading-tight font-semibold tracking-tight">
        {title}
      </h2>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export function RichTextInput({
  value,
  onValueChange,
  placeholder = "Write something...",
  minHeight = "64px",
  className,
}: {
  value: string;
  onValueChange: (val: string) => void;
  placeholder?: string;
  minHeight?: string;
  className?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
      placeholder={placeholder}
      style={{ minHeight }}
      className={cn(
        "w-full resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30",
        className,
      )}
    />
  );
}
