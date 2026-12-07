"use client";

import { Menu } from "@base-ui/react/menu";
import type { ComponentProps, ReactNode } from "react";
import { FloatingLayer, floatingSurface } from "./floating";

export function DropdownMenu({ modal = false, ...props }: ComponentProps<typeof Menu.Root>) {
  return <Menu.Root modal={modal} {...props} />;
}

export function DropdownMenuTrigger(props: ComponentProps<typeof Menu.Trigger>) {
  return <Menu.Trigger {...props} />;
}

export function DropdownMenuContent({
  children,
  container,
  className = "",
  align = "start",
}: {
  children?: ReactNode;
  container?: HTMLElement | null;
  className?: string;
  align?: "start" | "center" | "end";
}) {
  return (
    <FloatingLayer
      parts={Menu}
      role="popover"
      align={align}
      container={container}
      className={`${floatingSurface} min-w-44 rounded-[12px] p-1 ${className}`}
    >
      {children}
    </FloatingLayer>
  );
}

const ITEM_CLS =
  "flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-start text-[0.8125rem] leading-[1.4] text-(--eb-text) outline-none select-none transition-colors duration-100 data-highlighted:bg-(--eb-surface-hover)";

export function DropdownMenuItem({
  icon,
  children,
  className = "",
  ...props
}: ComponentProps<typeof Menu.Item> & { icon?: ReactNode }) {
  return (
    <Menu.Item {...props} className={`${ITEM_CLS} ${className}`}>
      {icon && <span className="flex size-4 shrink-0 items-center justify-center text-(--eb-text-muted) [&_svg]:size-4">{icon}</span>}
      <span className="truncate">{children}</span>
    </Menu.Item>
  );
}

export function DropdownMenuLinkItem({
  icon,
  children,
  className = "",
  ...props
}: ComponentProps<typeof Menu.LinkItem> & { icon?: ReactNode }) {
  return (
    <Menu.LinkItem {...props} className={`${ITEM_CLS} ${className}`}>
      {icon && <span className="flex size-4 shrink-0 items-center justify-center text-(--eb-text-muted) [&_svg]:size-4">{icon}</span>}
      <span className="truncate">{children}</span>
    </Menu.LinkItem>
  );
}
