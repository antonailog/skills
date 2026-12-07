import * as React from "react";
import { Loader2Icon } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import {
  DropdownMenu as BaseDropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent as BaseDropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger as BaseDropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import {
  Popover as BasePopover,
  PopoverContent,
  PopoverTrigger as BasePopoverTrigger,
} from "@/ui/popover";
import {
  Checkbox as BaseCheckbox,
} from "@/ui/checkbox";
import {
  Select as BaseSelect,
  SelectContent as BaseSelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

const reuiBadgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-md border font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border text-foreground",
        "success-outline":
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
        "warning-outline":
          "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
        "destructive-outline":
          "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400",
        "info-outline":
          "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
      },
      size: {
        sm: "h-5 px-1.5 text-[11px]",
        default: "h-6 px-2 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export function Badge({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof reuiBadgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(reuiBadgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-xs",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex items-center justify-between gap-2 px-6", className)}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export function CardAction({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-content" className={cn("px-6", className)} {...props} />
  );
}

export function CardFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6", className)}
      {...props}
    />
  );
}

export function Spinner({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export function useCopyToClipboard() {
  const copyToClipboard = React.useCallback((text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
  }, []);
  return { copyToClipboard };
}

export const DropdownMenu = BaseDropdownMenu;
export {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
};

export function DropdownMenuTrigger({
  render,
  children,
  ...props
}: React.ComponentProps<typeof BaseDropdownMenuTrigger> & {
  render?: React.ReactElement;
}) {
  if (render) {
    return (
      <BaseDropdownMenuTrigger asChild {...props}>
        {render}
      </BaseDropdownMenuTrigger>
    );
  }
  return (
    <BaseDropdownMenuTrigger {...props}>{children}</BaseDropdownMenuTrigger>
  );
}

export function DropdownMenuSubContent({
  side: _side,
  ...props
}: React.ComponentProps<typeof BaseDropdownMenuSubContent> & {
  side?: "top" | "right" | "bottom" | "left";
}) {
  return <BaseDropdownMenuSubContent {...props} />;
}

export const Popover = BasePopover;
export { PopoverContent };

export function PopoverTrigger({
  render,
  children,
  ...props
}: React.ComponentProps<typeof BasePopoverTrigger> & {
  render?: React.ReactElement;
}) {
  if (render) {
    return (
      <BasePopoverTrigger asChild {...props}>
        {render}
      </BasePopoverTrigger>
    );
  }
  return <BasePopoverTrigger {...props}>{children}</BasePopoverTrigger>;
}

export const Select = BaseSelect;
export { SelectItem, SelectTrigger, SelectValue };

export function SelectContent({
  alignItemWithTrigger: _alignItemWithTrigger,
  ...props
}: React.ComponentProps<typeof BaseSelectContent> & {
  alignItemWithTrigger?: boolean;
}) {
  return <BaseSelectContent {...props} />;
}

const FLAG_EMOJI: Record<string, string> = {
  us: "🇺🇸",
  gb: "🇬🇧",
  ca: "🇨🇦",
  au: "🇦🇺",
  de: "🇩🇪",
  my: "🇲🇾",
  es: "🇪🇸",
  jp: "🇯🇵",
  fr: "🇫🇷",
  it: "🇮🇹",
  br: "🇧🇷",
  in: "🇮🇳",
};

export function Checkbox({
  checked,
  indeterminate,
  ...props
}: React.ComponentProps<typeof BaseCheckbox> & { indeterminate?: boolean }) {
  return (
    <BaseCheckbox
      checked={indeterminate ? "indeterminate" : checked}
      {...props}
    />
  );
}

export function CountryFlag({ code }: { code: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 items-center justify-center text-sm leading-none"
    >
      {FLAG_EMOJI[code.toLowerCase()] ?? "🌐"}
    </span>
  );
}
