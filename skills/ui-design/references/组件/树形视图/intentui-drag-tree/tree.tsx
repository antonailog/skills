"use client"

import { CheckIcon, ChevronRightIcon, MinusIcon } from "@heroicons/react/20/solid"
import {
  Button,
  Checkbox,
  Tree as TreePrimitive,
  TreeItem as TreeItemPrimitive,
  TreeItemContent,
  composeRenderProps,
  type TreeItemContentProps,
  type TreeItemContentRenderProps,
  type TreeItemProps,
  type TreeProps,
} from "react-aria-components"
import { twJoin } from "tailwind-merge"
import { cn } from "@/lib/utils"

function cx<T>(
  base: string | string[],
  className?: string | ((values: T) => string)
): string | ((values: T) => string) {
  return composeRenderProps(className, (cls) => cn(base, cls))
}

export function Tree<T extends object>({ className, ...props }: TreeProps<T>) {
  return (
    <TreePrimitive
      className={cx(
        twJoin(
          "flex cursor-default flex-col gap-y-1 overflow-auto outline-hidden forced-color-adjust-none",
          "[--tree-active-bg:var(--accent)] [--tree-active-foreground:var(--accent-foreground)]"
        ),
        className
      )}
      {...props}
    />
  )
}

export function TreeItem<T extends object>({ className, ...props }: TreeItemProps<T>) {
  return (
    <TreeItemPrimitive
      className={cx(
        [
          "shrink-0 rounded-lg px-2 py-1.5 pe-2",
          "group/tree-item relative flex select-none rounded-lg transition-colors focus:outline-hidden",
          "hover:bg-muted/60",
          "focus:bg-(--tree-active-bg) focus:text-(--tree-active-foreground) focus:**:[.text-muted-foreground]:text-(--tree-active-foreground)",
          "data-[selected]:bg-(--tree-active-bg) data-[selected]:text-(--tree-active-foreground)",
          "data-[focus-visible]:ring-2 data-[focus-visible]:ring-ring/60",
          "data-[dragging]:opacity-40",
          "data-[drop-target]:bg-primary/10 data-[drop-target]:ring-2 data-[drop-target]:ring-primary",
          "**:data-[slot=avatar]:*:size-6 **:data-[slot=avatar]:size-6 sm:**:data-[slot=avatar]:*:size-5 sm:**:data-[slot=avatar]:size-5",
          "**:[svg]:size-5 **:[svg]:shrink-0 sm:**:[svg]:size-4",
          "**:[svg:not([data-slot=check-indicator]):not([data-slot=chevron])]:me-1",
          "disabled:opacity-50 data-[disabled]:opacity-50 forced-colors:text-[GrayText]",
          "href" in props ? "cursor-pointer" : "cursor-default",
        ],
        className
      )}
      {...props}
    />
  )
}

export interface TreeContentProps extends TreeItemContentProps {
  className?: string
}

export function TreeContent({ className, children, ...props }: TreeContentProps) {
  return (
    <TreeItemContent {...props}>
      {(values) => (
        <div
          className={cn(
            "relative flex w-full min-w-0 items-center gap-x-1 truncate text-sm/6",
            className
          )}
        >
          {values.allowsDragging && <Button className="sr-only" slot="drag" />}
          {values.selectionMode === "multiple" && values.selectionBehavior === "toggle" && (
            <Checkbox
              slot="selection"
              className="group/cb mr-1 flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-input bg-background text-primary-foreground shadow-xs transition-colors data-[indeterminate]:border-primary data-[indeterminate]:bg-primary data-[selected]:border-primary data-[selected]:bg-primary"
            >
              {({ isSelected, isIndeterminate }) =>
                isIndeterminate ? (
                  <MinusIcon data-slot="check-indicator" className="size-3" />
                ) : isSelected ? (
                  <CheckIcon data-slot="check-indicator" className="size-3" />
                ) : null
              }
            </Checkbox>
          )}
          <div
            className={twJoin(
              "relative w-[calc(calc(var(--tree-item-level)-1)*(--spacing(5)))] shrink-0 self-stretch",
              "before:pointer-events-none before:absolute before:inset-0 before:-ms-1 before:bg-[repeating-linear-gradient(to_right,transparent_0,transparent_19px,var(--border)_19px,var(--border)_20px)]"
            )}
          />
          {values.hasChildItems ? (
            <TreeIndicator
              values={{
                isDisabled: values.isDisabled,
                isExpanded: values.isExpanded,
              }}
            />
          ) : (
            <span aria-hidden className="block w-5 shrink-0" />
          )}
          {typeof children === "function" ? children(values) : children}
        </div>
      )}
    </TreeItemContent>
  )
}

export function TreeIndicator({
  values,
}: {
  values: Pick<TreeItemContentRenderProps, "isDisabled" | "isExpanded">
}) {
  return (
    <Button
      slot="chevron"
      isDisabled={values.isDisabled}
      className={twJoin(
        "shrink-0 cursor-pointer content-center text-muted-foreground hover:text-foreground",
        values.isExpanded && "text-foreground"
      )}
    >
      <ChevronRightIcon
        data-slot="chevron"
        className={twJoin(
          "size-5 transition-transform duration-200 ease-in-out sm:size-4",
          values.isExpanded && "rotate-90"
        )}
      />
    </Button>
  )
}

export type { TreeItemProps, TreeProps }
