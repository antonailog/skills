import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { motion } from "motion/react";
import { cloneElement, createContext, use, useRef, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { AutoHeight } from "./auto-height";
import { useScrollFades } from "./dom";
import { Indicator, IndicatorGroup } from "./indicator";

type Variant = "underline" | "pill";
type Orientation = "horizontal" | "vertical";

const TabsContext = createContext<{ variant: Variant; orientation: Orientation }>({
  variant: "underline",
  orientation: "horizontal",
});

export type TabsProps = Omit<ComponentProps<typeof BaseTabs.Root>, "className" | "orientation"> & {
  variant?: Variant;
  orientation?: Orientation;
  className?: string;
};

export function Tabs({
  variant = "underline",
  orientation = "horizontal",
  className = "",
  ...props
}: TabsProps) {
  return (
    <TabsContext value={{ variant, orientation }}>
      <BaseTabs.Root
        orientation={orientation}
        className={`min-w-0 ${orientation === "vertical" ? "flex gap-6" : ""} ${className}`}
        {...props}
      />
    </TabsContext>
  );
}

export type TabsListProps = Omit<ComponentProps<typeof BaseTabs.List>, "className" | "render"> & {
  className?: string;
};

export function TabsList({ className = "", children, ...props }: TabsListProps) {
  const { variant, orientation } = use(TabsContext);
  const ref = useRef<HTMLDivElement>(null);
  useScrollFades(ref, "x");
  const vertical = orientation === "vertical";
  const underline = variant === "underline";

  return (
    <div
      className={`relative isolate min-w-0 shrink-0 ${
        underline
          ? `after:absolute after:-z-10 after:bg-(--eased-tabs-line-subtle) ${
              vertical ? "after:inset-y-0 after:left-0 after:w-px" : "after:inset-x-0 after:bottom-0 after:h-px"
            }`
          : ""
      } ${className}`}
    >
      <BaseTabs.List
        ref={ref}
        render={<motion.div layoutScroll />}
        className={`relative -m-1 flex p-1 ${
          vertical
            ? `flex-col ${underline ? "" : "gap-0.5"}`
            : `eased-tabs-fade-x overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                underline ? "gap-5" : "gap-0.5"
              }`
        }`}
        {...props}
      >
        <IndicatorGroup>{children}</IndicatorGroup>
      </BaseTabs.List>
    </div>
  );
}

export type TabProps = Omit<ComponentProps<typeof BaseTabs.Tab>, "className" | "render" | "children"> & {
  children: ReactNode;
  render?: ReactElement;
  icon?: ReactNode;
  className?: string;
};

const TAB = {
  underline: {
    horizontal: "h-(--eased-tabs-control-lg) px-0",
    vertical: "h-(--eased-tabs-control-md) pl-4 pr-2 justify-start",
    indicator: {
      horizontal: "inset-x-0 bottom-0 h-0.5 rounded-(--eased-tabs-radius-pill) bg-(--eased-tabs-text)",
      vertical: "inset-y-1.5 left-0 w-0.5 rounded-(--eased-tabs-radius-pill) bg-(--eased-tabs-text)",
    },
  },
  pill: {
    horizontal: "h-(--eased-tabs-control-sm) rounded-(--eased-tabs-radius-control-sm) px-3",
    vertical: "h-(--eased-tabs-control-sm) rounded-(--eased-tabs-radius-control-sm) px-3 justify-start",
    indicator: {
      horizontal: "inset-0 rounded-[inherit] bg-(--eased-tabs-surface-active)",
      vertical: "inset-0 rounded-[inherit] bg-(--eased-tabs-surface-active)",
    },
  },
} as const;

export function Tab({ children, icon, render, nativeButton, className = "", ...props }: TabProps) {
  const { variant, orientation } = use(TabsContext);
  const t = TAB[variant];
  return (
    <BaseTabs.Tab
      {...props}
      nativeButton={nativeButton ?? (render === undefined || render.type === "button")}
      render={(htmlProps, state) => {
        const content = (
          <>
            {state.active && <Indicator className={t.indicator[orientation]} />}
            {icon && (
              <span className="relative z-1 flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">
                {icon}
              </span>
            )}
            <span className="relative z-1">{children}</span>
          </>
        );
        return render ? (
          cloneElement(render, htmlProps, content)
        ) : (
          <button type="button" {...htmlProps}>
            {content}
          </button>
        );
      }}
      className={(state) =>
        `eased-tabs-ui eased-tabs-focus-ring relative flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap select-none ${
          t[orientation]
        } ${
          state.disabled
            ? "cursor-not-allowed text-(--eased-tabs-text-disabled)"
            : state.active
              ? "cursor-default text-(--eased-tabs-text)"
              : `cursor-pointer text-(--eased-tabs-text-muted) ${
                  variant === "pill" ? "eased-tabs-tab-inactive-pill" : "eased-tabs-tab-inactive"
                }`
        } ${className}`
      }
    />
  );
}

export type TabsPanelsProps = {
  children: ReactNode;
  className?: string;
};

export function TabsPanels({ children, className = "" }: TabsPanelsProps) {
  const { orientation } = use(TabsContext);
  return (
    <AutoHeight
      fade={false}
      className={`min-w-0 ${orientation === "vertical" ? "flex-1" : ""} ${className}`}
      innerClassName="grid"
    >
      {children}
    </AutoHeight>
  );
}

export type TabsPanelProps = Omit<ComponentProps<typeof BaseTabs.Panel>, "className"> & {
  className?: string;
};

export function TabsPanel({ className = "", ...props }: TabsPanelProps) {
  return (
    <BaseTabs.Panel
      className={`eased-tabs-panel eased-tabs-focus-ring col-start-1 row-start-1 min-w-0 rounded-(--eased-tabs-radius-control-xs) ${className}`}
      {...props}
    />
  );
}
