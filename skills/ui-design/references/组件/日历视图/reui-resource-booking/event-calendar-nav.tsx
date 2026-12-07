"use client";

import type { ReactNode } from "react";
import {
  useEventCalendarNavigation,
  useEventCalendarSelector,
  useEventCalendarSettings,
  useEventCalendarViewConfig,
} from "./event-calendar";
import { toZoned } from "./event-calendar-lib";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { format } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/ui/tooltip";

function useNavButtonProps(): {
  variant: "ghost" | "outline" | "secondary" | "default";
  size: "sm" | "default";
  iconSize: "icon-sm" | "icon";
  className: string | undefined;
} {
  const viewConfig = useEventCalendarViewConfig();
  return {
    variant: viewConfig.navButtonVariant,
    size: viewConfig.navButtonSize,
    iconSize: viewConfig.navButtonSize === "sm" ? "icon-sm" : "icon",
    className: viewConfig.classNames?.navButton,
  };
}

function useNavTooltipConfig(): {
  disabled: boolean;
  side: "top" | "bottom" | "left" | "right";
  delay: number;
  className: string | undefined;
} {
  const viewConfig = useEventCalendarViewConfig();
  const config =
    viewConfig.navTooltips === false ? undefined : viewConfig.navTooltips;
  return {
    disabled: viewConfig.navTooltips === false,
    side: config?.side ?? "top",
    delay: config?.delay ?? 600,
    className: viewConfig.classNames?.navTooltip,
  };
}

type NavButtonProps = Omit<React.ComponentProps<"button">, "children"> & {
  children?: ReactNode;
  tooltip?: ReactNode | null;
};

function NavTooltip({
  content,
  children,
}: {
  content: ReactNode | null;
  children: React.ReactElement;
}) {
  const tooltips = useNavTooltipConfig();
  if (tooltips.disabled || content === null || content === undefined)
    return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={tooltips.side} className={tooltips.className}>
        {content}
      </TooltipContent>
    </Tooltip>
  );
}

function EventCalendarNavToday({
  className,
  children,
  tooltip,
  ...props
}: NavButtonProps) {
  const { today, isToday } = useEventCalendarNavigation();
  const settings = useEventCalendarSettings();
  const nav = useNavButtonProps();
  const defaultTooltip = useEventCalendarSelector(() =>
    format(
      toZoned(new Date(), settings.timeZone),
      settings.i18n.formats.dayTitle,
      { locale: settings.locale },
    ),
  );
  return (
    <NavTooltip content={tooltip === undefined ? defaultTooltip : tooltip}>
      <Button
        variant={nav.variant}
        size={nav.size}
        data-slot="event-calendar-nav-today"
        data-active={isToday || undefined}
        className={cn(nav.className, className)}
        onClick={today}
        {...props}
      >
        {children ?? settings.i18n.labels.today}
      </Button>
    </NavTooltip>
  );
}

function EventCalendarNavPrev({
  className,
  children,
  tooltip,
  ...props
}: NavButtonProps) {
  const { prev } = useEventCalendarNavigation();
  const settings = useEventCalendarSettings();
  const nav = useNavButtonProps();
  return (
    <NavTooltip
      content={tooltip === undefined ? settings.i18n.labels.previous : tooltip}
    >
      <Button
        variant={nav.variant}
        size={nav.iconSize}
        data-slot="event-calendar-nav-prev"
        aria-label={settings.i18n.labels.previous}
        className={cn(nav.className, className)}
        onClick={prev}
        {...props}
      >
        {children ?? <ChevronLeftIcon className="size-4" aria-hidden="true" />}
      </Button>
    </NavTooltip>
  );
}

function EventCalendarNavNext({
  className,
  children,
  tooltip,
  ...props
}: NavButtonProps) {
  const { next } = useEventCalendarNavigation();
  const settings = useEventCalendarSettings();
  const nav = useNavButtonProps();
  return (
    <NavTooltip
      content={tooltip === undefined ? settings.i18n.labels.next : tooltip}
    >
      <Button
        variant={nav.variant}
        size={nav.iconSize}
        data-slot="event-calendar-nav-next"
        aria-label={settings.i18n.labels.next}
        className={cn(nav.className, className)}
        onClick={next}
        {...props}
      >
        {children ?? <ChevronRightIcon className="size-4" aria-hidden="true" />}
      </Button>
    </NavTooltip>
  );
}

interface EventCalendarTitleProps extends useRender.ComponentProps<"div"> {
  format?: (ctx: { title: string }) => ReactNode;
}

function EventCalendarTitle({
  className,
  render,
  format: formatTitle,
  ...props
}: EventCalendarTitleProps) {
  const { title } = useEventCalendarNavigation();
  const viewConfig = useEventCalendarViewConfig();
  const defaultProps = {
    "data-slot": "event-calendar-title",
    "aria-live": "polite" as const,
    className: cn(
      "min-w-0 truncate text-sm font-semibold",
      viewConfig.classNames?.title,
      className,
    ),
    children: formatTitle?.({ title }) ?? title,
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

type EventCalendarToolbarProps = useRender.ComponentProps<"div">;

function EventCalendarToolbar({
  className,
  render,
  ...props
}: EventCalendarToolbarProps) {
  const viewConfig = useEventCalendarViewConfig();
  const defaultProps = {
    "data-slot": "event-calendar-toolbar",
    className: cn(
      "flex items-center gap-2",
      viewConfig.classNames?.toolbar,
      className,
    ),
    children: props.children,
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

interface EventCalendarNavProps extends useRender.ComponentProps<"div"> {
  showViewSwitcher?: boolean;
}

function EventCalendarNav({
  className,
  render,
  children,
  showViewSwitcher: _showViewSwitcher = true,
  ...props
}: EventCalendarNavProps) {
  const viewConfig = useEventCalendarViewConfig();
  const tooltips = useNavTooltipConfig();
  const defaultProps = {
    "data-slot": "event-calendar-nav",
    className: cn(
      "flex min-w-0 flex-wrap items-center gap-1 px-2 py-2",
      viewConfig.stickyNav && "bg-background sticky top-0 z-30",
      viewConfig.classNames?.nav,
      className,
    ),
    children: children ?? (
      <TooltipProvider delayDuration={tooltips.delay}>
        <EventCalendarNavToday />
        <div className="flex items-center">
          <EventCalendarNavPrev />
          <EventCalendarNavNext />
        </div>
        <EventCalendarTitle className="ms-3" />
        <div className="grow" />
      </TooltipProvider>
    ),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export {
  EventCalendarNav,
  EventCalendarNavNext,
  EventCalendarNavPrev,
  EventCalendarNavToday,
  EventCalendarTitle,
  EventCalendarToolbar,
};
export type {
  EventCalendarNavProps,
  EventCalendarTitleProps,
  EventCalendarToolbarProps,
};
