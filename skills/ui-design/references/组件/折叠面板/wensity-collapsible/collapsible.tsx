// https://ui.wensity.com/components/collapsible | MIT
"use client";

import * as React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { IconChevronDown, IconChevronRight } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import "./wensity-collapsible.css";

/* ─── Types ─────────────────────────────────────────────────── */

export type CollapsibleVariant = "inline" | "card" | "section" | "sidebar" | "preview";

export interface CollapsibleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  variant?: CollapsibleVariant;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** preview variant only: visible height while collapsed, in px. Default 96. */
  previewHeight?: number;
  children: React.ReactNode;
}

export interface CollapsibleTriggerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  children?: React.ReactNode | ((state: { open: boolean }) => React.ReactNode);
  /** Hide the chevron indicator (e.g. when the trigger already communicates state, like preview's "Show more"). */
  hideIcon?: boolean;
}

export type CollapsibleContentProps = React.HTMLAttributes<HTMLDivElement>;

/* ─── Context ───────────────────────────────────────────────── */

type CollapsibleContextValue = {
  variant: CollapsibleVariant;
  previewHeight: number;
  open: boolean;
};

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null);

function useCollapsibleContext() {
  const ctx = React.useContext(CollapsibleContext);
  if (!ctx) throw new Error("Collapsible compound components must be used within <Collapsible>");
  return ctx;
}

/* ─── Variant Styles ────────────────────────────────────────── */

const rootVariantClasses: Record<CollapsibleVariant, string> = {
  inline: "",
  card: "overflow-hidden rounded-(--wensity-collapsible-radius-surface)",
  section: cn("border-t first:border-t-0", "border-(--wensity-collapsible-border-subtle)"),
  sidebar: "",
  preview: "relative flex flex-col gap-2",
};

const triggerVariantClasses: Record<CollapsibleVariant, string> = {
  inline: "gap-2 text-[14px] font-medium",
  card: "gap-3 px-4 py-3.5 text-[15px] font-medium",
  section: "gap-3 py-4 text-left text-[14px] font-medium",
  sidebar: cn(
    "gap-2 rounded-full px-3 py-2 text-[14px] font-medium",
    "data-[panel-open]:bg-(--wensity-collapsible-surface-selected)",
  ),
  preview: "gap-1.5 text-[13px] font-medium",
};

const triggerHoverClasses: Record<CollapsibleVariant, string> = {
  inline: "",
  card: "hover:bg-(--wensity-collapsible-surface-hover)",
  section: "",
  sidebar:
    "hover:bg-(--wensity-collapsible-surface-hover) data-[panel-open]:hover:bg-(--wensity-collapsible-surface-selected)",
  preview: "",
};

const contentPaddingClasses: Record<CollapsibleVariant, string> = {
  inline: "pt-2",
  card: "px-4 pb-4",
  section: "pb-4",
  sidebar: "py-1 pl-6",
  preview: "",
};

/* ─── <Collapsible> ─────────────────────────────────────────── */

export const Collapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(
  (
    {
      variant = "inline",
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      disabled = false,
      previewHeight = 96,
      className,
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : uncontrolledOpen;

    const handleOpenChange = React.useCallback(
      (next: boolean) => {
        if (!isControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [isControlled, onOpenChange],
    );

    const ctx = React.useMemo<CollapsibleContextValue>(
      () => ({ variant, previewHeight, open }),
      [variant, previewHeight, open],
    );

    const rootStyle =
      variant === "preview"
        ? ({
            ...style,
            "--wensity-collapsible-preview-height": `${previewHeight}px`,
          } as React.CSSProperties)
        : style;

    return (
      <CollapsibleContext.Provider value={ctx}>
        <BaseCollapsible.Root
          ref={ref}
          open={open}
          onOpenChange={(next) => handleOpenChange(next)}
          disabled={disabled}
          data-slot="collapsible"
          data-variant={variant}
          data-wensity-collapsible-surface={variant === "card" ? "panel" : undefined}
          className={cn(rootVariantClasses[variant], className)}
          style={rootStyle}
          {...props}
        >
          {children}
        </BaseCollapsible.Root>
      </CollapsibleContext.Provider>
    );
  },
);
Collapsible.displayName = "Collapsible";

/* ─── <CollapsibleTrigger> ──────────────────────────────────── */

export const CollapsibleTrigger = React.forwardRef<HTMLButtonElement, CollapsibleTriggerProps>(
  ({ className, children, hideIcon = false, ...props }, ref) => {
    const { variant, open } = useCollapsibleContext();

    return (
      <BaseCollapsible.Trigger
        ref={ref}
        data-slot="collapsible-trigger"
        className={cn(
          "wensity-collapsible-trigger group/collapsible-trigger flex w-full cursor-pointer items-center rounded-(--wensity-collapsible-radius-control-sm) text-left outline-none",
          "text-(--wensity-collapsible-fg)",
          "focus-visible:ring-2 focus-visible:ring-(--wensity-collapsible-ring) focus-visible:ring-offset-2 focus-visible:ring-offset-(--wensity-collapsible-bg)",
          "disabled:pointer-events-none disabled:opacity-45",
          triggerVariantClasses[variant],
          triggerHoverClasses[variant],
          className,
        )}
        {...props}
      >
        {variant === "sidebar" && !hideIcon ? (
          <span
            aria-hidden="true"
            className={cn(
              "wensity-collapsible-chevron flex shrink-0 items-center justify-center text-(--wensity-collapsible-muted-fg)",
              "group-data-[panel-open]/collapsible-trigger:rotate-90",
            )}
          >
            <IconChevronRight className="size-4" stroke={1.9} />
          </span>
        ) : null}
        <span className="flex-1">
          {typeof children === "function" ? children({ open }) : children}
        </span>
        {variant !== "sidebar" && !hideIcon ? (
          <span
            aria-hidden="true"
            className={cn(
              "wensity-collapsible-chevron flex shrink-0 items-center justify-center text-(--wensity-collapsible-muted-fg)",
              "group-data-[panel-open]/collapsible-trigger:rotate-180",
            )}
          >
            <IconChevronDown className="size-4" stroke={1.9} />
          </span>
        ) : null}
      </BaseCollapsible.Trigger>
    );
  },
);
CollapsibleTrigger.displayName = "CollapsibleTrigger";

/* ─── <CollapsibleContent> ──────────────────────────────────── */

export const CollapsibleContent = React.forwardRef<HTMLDivElement, CollapsibleContentProps>(
  ({ className, children, style, ...props }, ref) => {
    const { variant, previewHeight, open } = useCollapsibleContext();
    const isPreview = variant === "preview";
    const innerRef = React.useRef<HTMLDivElement>(null);
    const [overflows, setOverflows] = React.useState(false);
    const [expandedHeight, setExpandedHeight] = React.useState<number | null>(null);

    React.useLayoutEffect(() => {
      if (!isPreview || !innerRef.current) return;
      const el = innerRef.current;
      const measure = () => {
        const nextHeight = el.scrollHeight;
        setExpandedHeight(nextHeight);
        setOverflows(nextHeight > previewHeight + 1);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }, [isPreview, previewHeight, children]);

    if (isPreview) {
      const previewStyle = {
        ...style,
        height: open ? (expandedHeight ?? "auto") : previewHeight,
        overflow: "hidden",
      } as React.CSSProperties;

      return (
        <BaseCollapsible.Panel
          ref={ref}
          keepMounted
          hidden={false}
          data-slot="collapsible-content"
          className={cn("wensity-collapsible-preview-panel", className)}
          style={previewStyle}
          {...props}
        >
          <div ref={innerRef} className={contentPaddingClasses[variant]}>
            {children}
          </div>
          {overflows ? (
            <div
              aria-hidden="true"
              className={cn(
                "wensity-collapsible-fade pointer-events-none absolute inset-x-0 bottom-0 h-12",
                "bg-linear-to-t from-(--wensity-collapsible-bg) to-transparent",
                open && "opacity-0",
              )}
            />
          ) : null}
        </BaseCollapsible.Panel>
      );
    }

    return (
      <BaseCollapsible.Panel
        ref={ref}
        keepMounted
        data-slot="collapsible-content"
        className={cn("wensity-collapsible-panel", className)}
        style={style}
        {...props}
      >
        <div className={contentPaddingClasses[variant]}>{children}</div>
      </BaseCollapsible.Panel>
    );
  },
);
CollapsibleContent.displayName = "CollapsibleContent";
