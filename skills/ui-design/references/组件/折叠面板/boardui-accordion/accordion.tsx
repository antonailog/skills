// https://www.boardui.com/zh-hans/components/accordion | MIT
// 移植说明：保留 react-aria-components DisclosureGroup/Disclosure 与 @remixicon/react；将 BoardUI 私有语义色映射到等价的 shadcn/neutral token，并将 blur-0 改为 [filter:blur(0px)] 以适配 Tailwind v4。
import { createContext, useContext } from "react"
import type { ComponentType, ReactNode } from "react"
import {
  Button as AriaButton,
  Disclosure as AriaDisclosure,
  DisclosureGroup as AriaDisclosureGroup,
  DisclosurePanel as AriaDisclosurePanel,
  Heading as AriaHeading,
} from "react-aria-components"
import type {
  DisclosureGroupProps as AriaDisclosureGroupProps,
  DisclosureProps as AriaDisclosureProps,
} from "react-aria-components"
import { RiAddLine, RiArrowDownSLine } from "@remixicon/react"

import { cn } from "@/lib/utils"

type IconComponent = ComponentType<{
  className?: string
  "aria-hidden"?: boolean | "true" | "false"
}>

export type AccordionVariant = "divided" | "contained" | "separated"

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]"

const styles = {
  group: {
    divided: "flex flex-col divide-y divide-border",
    // Cards on a tray, inverted in dark mode so the cards stay a step lighter than the page.
    contained:
      "flex flex-col gap-[3px] rounded-[26px] bg-neutral-100 p-[3px] ring-1 ring-black/[0.04] dark:bg-neutral-950 dark:ring-white/8",
    separated: "flex flex-col gap-2",
  },
  item: {
    divided: "",
    contained: "rounded-[23px] bg-white dark:bg-neutral-900",
    separated:
      "rounded-2xl border border-border bg-white shadow-xs dark:bg-neutral-900",
  },
  trigger: {
    divided: "rounded-lg py-4",
    contained: "rounded-[23px] px-5 py-4",
    separated: "rounded-2xl px-4 py-3.5",
  },
  content: {
    divided: "pb-4",
    contained: "px-5 pb-5",
    separated: "px-4 pb-4",
  },
} as const

interface AccordionContextValue {
  variant: AccordionVariant
  indicator: "chevron" | "plus"
}

const AccordionContext = createContext<AccordionContextValue>({
  variant: "divided",
  indicator: "chevron",
})

export interface AccordionProps
  extends Omit<AriaDisclosureGroupProps, "className" | "children"> {
  variant?: AccordionVariant
  /** `chevron` flips to point up; `plus` turns into a close. Default `chevron`. */
  indicator?: "chevron" | "plus"
  className?: string
  children: ReactNode
}

export function Accordion({
  variant = "divided",
  indicator = "chevron",
  className,
  children,
  ...props
}: AccordionProps) {
  return (
    <AccordionContext.Provider value={{ variant, indicator }}>
      <AriaDisclosureGroup
        {...props}
        className={cn(styles.group[variant], className)}
      >
        {children}
      </AriaDisclosureGroup>
    </AccordionContext.Provider>
  )
}

export interface AccordionItemProps
  extends Omit<AriaDisclosureProps, "className" | "children"> {
  title: ReactNode
  /** Supporting line under the title, e.g. a summary of the settings inside. */
  description?: ReactNode
  /** Remix Icon before the title. */
  icon?: IconComponent
  /** Heading level of the title. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  className?: string
  children: ReactNode
}

export function AccordionItem({
  title,
  description,
  icon: Icon,
  headingLevel = 3,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const { variant, indicator } = useContext(AccordionContext)
  const Indicator = indicator === "plus" ? RiAddLine : RiArrowDownSLine

  return (
    <AriaDisclosure
      {...props}
      className={cn(
        "group/item data-[disabled]:opacity-50",
        styles.item[variant],
        className,
      )}
    >
      <AriaHeading level={headingLevel} className="flex">
        <AriaButton
          slot="trigger"
          className={({ isFocusVisible }) =>
            cn(
              "group/trigger flex w-full cursor-pointer items-center gap-3 text-start outline-none",
              "disabled:cursor-not-allowed",
              isFocusVisible && "ring-2 ring-ring ring-inset",
              styles.trigger[variant],
            )
          }
        >
          {Icon ? (
            <Icon
              className="size-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              aria-hidden
            />
          ) : null}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-[15px] leading-snug font-medium tracking-[-0.01em] text-foreground">
              {title}
            </span>
            {description ? (
              <span className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </span>
            ) : null}
          </span>
          <Indicator
            aria-hidden
            className={cn(
              "size-5 shrink-0 text-neutral-400 transition-[rotate,color] duration-300 motion-reduce:transition-none dark:text-neutral-500",
              EASE,
              "group-hover/trigger:text-neutral-600 group-data-[expanded]/item:text-foreground dark:group-hover/trigger:text-neutral-300",
              indicator === "plus"
                ? "group-data-[expanded]/item:rotate-45"
                : "group-data-[expanded]/item:rotate-180",
            )}
          />
        </AriaButton>
      </AriaHeading>
      <AriaDisclosurePanel
        className={cn(
          "h-(--disclosure-panel-height) overflow-clip transition-[height] duration-300 motion-reduce:transition-none",
          EASE,
        )}
      >
        <div
          className={cn(
            "text-sm leading-relaxed text-muted-foreground",
            "opacity-0 transition-[opacity,translate,filter] duration-300 motion-reduce:transition-none",
            "motion-safe:-translate-y-1 motion-safe:[filter:blur(4px)]",
            "group-data-[expanded]/item:translate-y-0 group-data-[expanded]/item:opacity-100 group-data-[expanded]/item:[filter:blur(0px)]",
            EASE,
            styles.content[variant],
          )}
        >
          {children}
        </div>
      </AriaDisclosurePanel>
    </AriaDisclosure>
  )
}
