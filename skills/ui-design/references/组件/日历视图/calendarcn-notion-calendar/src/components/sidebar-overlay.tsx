import * as React from "react";
import { cn } from "@/lib/utils";

export const CALENDAR_SIDEBAR_COLORS_CLASS = cn(
  "[--sidebar:var(--calendar-sidebar)]",
  "[--sidebar-foreground:var(--calendar-sidebar-foreground)]",
  "[--sidebar-primary:var(--calendar-sidebar-primary)]",
  "[--sidebar-primary-foreground:var(--calendar-sidebar-primary-foreground)]",
  "[--sidebar-accent:var(--calendar-sidebar-accent)]",
  "[--sidebar-accent-foreground:var(--calendar-sidebar-accent-foreground)]",
  "[--sidebar-border:var(--calendar-sidebar-border)]",
  "[--sidebar-ring:var(--calendar-sidebar-ring)]",
);

interface SidebarOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side: "left" | "right";
  title: string;
  description: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export function SidebarOverlay({
  open,
  onOpenChange,
  side,
  className,
  style,
  children,
}: SidebarOverlayProps) {
  if (!open) return null;
  return (
    <div
      className="absolute inset-0 z-40 flex bg-black/25"
      onClick={() => onOpenChange(false)}
    >
      <div
        data-sidebar="sidebar"
        data-slot="sidebar"
        data-mobile="true"
        onClick={(e) => e.stopPropagation()}
        className={cn(
          CALENDAR_SIDEBAR_COLORS_CLASS,
          "bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) max-w-[85%] flex-col shadow-xl",
          side === "right" ? "ml-auto border-l" : "mr-auto border-r",
          className,
        )}
        style={style}
      >
        {children}
      </div>
    </div>
  );
}
