// 来源：https://smoothui.dev/r/toggle-group.json，许可证 MIT
// 移植：基于已安装的 @base-ui/react/toggle-group 与 @base-ui/react/toggle 还原 SmoothUI 分段切换原语。

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

export type ToggleGroupRootProps = ComponentProps<
  typeof ToggleGroupPrimitive
> & {
  className?: string;
  children?: ReactNode;
  type?: "single" | "multiple";
};

export type ToggleGroupItemProps = {
  "aria-label"?: string;
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  value: string;
};

export const ToggleGroupRoot = ({
  className,
  children,
  multiple,
  type,
  ...props
}: ToggleGroupRootProps) => {
  const isMultiple = multiple ?? type === "multiple";
  return (
    <ToggleGroupPrimitive
      className={cn(
        "inline-flex items-center justify-center gap-0.5 rounded-lg bg-foreground/10 p-1",
        className
      )}
      data-slot="toggle-group"
      multiple={isMultiple}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive>
  );
};

export const ToggleGroupItem = ({
  className,
  children,
  ...props
}: ToggleGroupItemProps) => (
  <TogglePrimitive
    className={cn(
      "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-md border-transparent bg-transparent px-2.5 text-sm font-medium text-foreground/80 shadow-none outline-none transition-colors duration-150",
      "hover:bg-muted/80 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
      "data-pressed:bg-background data-pressed:text-foreground data-pressed:shadow-sm dark:data-pressed:bg-foreground/15",
      className
    )}
    {...props}
  >
    {children}
  </TogglePrimitive>
);
