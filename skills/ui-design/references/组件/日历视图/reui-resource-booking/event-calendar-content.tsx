"use client";

import { type ComponentType, type ReactNode } from "react";
import {
  useEventCalendarSelector,
  useEventCalendarViewConfig,
} from "./event-calendar";
import { EventCalendarResourceView } from "./event-calendar-resource-view";
import type { CalendarView } from "./event-calendar-types";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@/lib/utils";

const DEFAULT_VIEW_COMPONENTS: Record<CalendarView, ComponentType> = {
  month: EventCalendarResourceView,
  week: EventCalendarResourceView,
  day: EventCalendarResourceView,
  days: EventCalendarResourceView,
  agenda: EventCalendarResourceView,
  resource: EventCalendarResourceView,
};

interface EventCalendarContentProps extends Omit<
  useRender.ComponentProps<"div">,
  "children"
> {
  components?: Partial<Record<CalendarView, ComponentType>>;
  children?: ReactNode;
}

function EventCalendarContent({
  className,
  render,
  components,
  children,
  ...props
}: EventCalendarContentProps) {
  const viewConfig = useEventCalendarViewConfig();
  const view = useEventCalendarSelector((state) => state.view);
  const loading = useEventCalendarSelector((state) => state.loading);

  const resolved = {
    ...DEFAULT_VIEW_COMPONENTS,
    ...viewConfig.components,
    ...components,
  };
  const ActiveView = resolved[view] ?? EventCalendarResourceView;

  const defaultProps = {
    "data-slot": "event-calendar-content",
    "data-view": view,
    "data-loading": loading || undefined,
    className: cn(
      "relative flex min-h-0 min-w-0 flex-1 flex-col",
      "data-loading:pointer-events-none data-loading:opacity-60",
      viewConfig.classNames?.content,
      className,
    ),
    children: children ?? <ActiveView />,
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export { DEFAULT_VIEW_COMPONENTS, EventCalendarContent };
export type { EventCalendarContentProps };
