import { useContext, useState } from "react";
import type { ComponentProps, ComponentType, ContextType, KeyboardEventHandler, ReactNode, Ref } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { RiArrowRightSLine, RiFileLine, RiFolder3Line, RiFolderOpenLine } from "@remixicon/react";
import {
  Button as AriaButton,
  CollectionRendererContext,
  DefaultCollectionRenderer,
  Tree as AriaTree,
  TreeItem as AriaTreeItem,
  TreeItemContent,
  TreeStateContext,
} from "react-aria-components";
import type {
  Key,
  TreeProps as AriaTreeProps,
  TreeItemProps as AriaTreeItemProps,
} from "react-aria-components";
import { cn as cx } from "@/lib/utils";
import { useDirection } from "./direction";

const MENU_ITEM_ACTIVE = "bg-(--btv-dropdown-item-hover)";

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export interface TreeViewProps<T extends object> extends AriaTreeProps<T> {
  /** Medium rows are 36px tall; small rows are 32px. */
  size?: "sm" | "md";
  /** Show connected trunks and curved branches beside nested rows. */
  showGuides?: boolean;
  onKeyDownCapture?: KeyboardEventHandler<HTMLDivElement>;
  ref?: Ref<HTMLDivElement>;
}

export function TreeView<T extends object>({
  size = "md",
  showGuides = true,
  selectionMode = "single",
  renderEmptyState = () => "No items.",
  className,
  onKeyDownCapture,
  ref,
  ...props
}: TreeViewProps<T>) {
  const direction = useDirection();
  const parentRenderer = useContext(CollectionRendererContext);
  const renderer =
    parentRenderer === DefaultCollectionRenderer && !props.dragAndDropHooks
      ? TREE_VIEW_RENDERER
      : parentRenderer;

  return (
    <div
      className="contents"
      onKeyDownCapture={(event) => {
        onKeyDownCapture?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key !== (direction === "rtl" ? "ArrowLeft" : "ArrowRight")) return;
        const row = event.target;
        if (!(row instanceof HTMLElement) || row.getAttribute("role") !== "row" || row.getAttribute("aria-expanded") !== "true") return;

        const level = Number(row.getAttribute("aria-level"));
        const tree = row.closest('[role="treegrid"]');
        const rows = Array.from(tree?.querySelectorAll<HTMLElement>('[role="row"][data-key]') ?? []).filter(
          (item) => item.closest('[role="treegrid"]') === tree && !item.closest("[data-tree-view-exiting]"),
        );
        for (let index = rows.indexOf(row) + 1; index < rows.length; index++) {
          const child = rows[index];
          if (Number(child.getAttribute("aria-level")) <= level) break;
          if (child.getAttribute("aria-disabled") !== "true") {
            event.preventDefault();
            event.stopPropagation();
            child.focus();
            return;
          }
        }
      }}
    >
      <CollectionRendererContext.Provider value={renderer}>
        <AriaTree
          {...props}
          ref={ref}
          selectionMode={selectionMode}
          data-size={size}
          data-show-guides={showGuides}
          renderEmptyState={renderEmptyState}
          className={(state) =>
            cx(
              "group/tree-view flex w-full min-w-0 flex-col rounded-3xl border border-(--btv-border-button-default) bg-(--btv-bg-primary-default) p-2 outline-none",
              renderer === TREE_VIEW_RENDERER ? "gap-0" : "gap-0.5",
              "data-[empty]:px-4 data-[empty]:py-8 data-[empty]:text-center data-[empty]:text-sm data-[empty]:text-(--btv-text-tertiary)",
              "data-[focus-visible]:ring-2 data-[focus-visible]:ring-(--btv-focus-ring)",
              typeof className === "function" ? className(state) : className,
            )
          }
        />
      </CollectionRendererContext.Provider>
    </div>
  );
}

export interface TreeViewItemProps<T extends object = object>
  extends Omit<AriaTreeItemProps<T>, "textValue" | "children"> {
  label: string;
  textValue?: string;
  icon?: IconComponent | null;
  expandedIcon?: IconComponent;
  iconClassName?: string;
  trailingContent?: ReactNode;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function TreeViewItem<T extends object = object>({
  label,
  textValue = label,
  icon,
  expandedIcon,
  iconClassName,
  trailingContent,
  children,
  className,
  style,
  ref,
  ...props
}: TreeViewItemProps<T>) {
  const direction = useDirection();

  return (
    <AriaTreeItem
      {...props}
      ref={ref}
      textValue={textValue}
      style={(state) => ({
        paddingInlineStart: `calc(0.5rem + ${state.level - 1} * 1.25rem)`,
        ...(typeof style === "function" ? style(state) : style),
      })}
      className={(state) =>
        cx(
          "btv-text-body relative flex min-h-9 min-w-0 cursor-pointer items-center gap-2 rounded-xl pe-2 text-(--btv-text-primary) outline-none",
          "transition-[background-color,color,box-shadow] duration-150 motion-reduce:transition-none",
          "group-data-[size=sm]/tree-view:min-h-8 group-data-[size=sm]/tree-view:text-[13px]",
          (state.isHovered || state.isPressed || state.isFocusVisible) && !state.isDisabled && MENU_ITEM_ACTIVE,
          state.isSelected && MENU_ITEM_ACTIVE,
          state.isFocusVisible && "ring-2 ring-inset ring-(--btv-focus-ring)",
          state.isDisabled && "cursor-default text-(--btv-text-placeholder)",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      <TreeItemContent>
        {({ hasChildItems, isExpanded, isDisabled, level, state, id }) => {
          const Icon =
            icon === null
              ? null
              : isExpanded && expandedIcon
                ? expandedIcon
                : (icon ?? (hasChildItems ? (isExpanded ? RiFolderOpenLine : RiFolder3Line) : RiFileLine));

          return (
            <>
              <TreeGuides
                state={state}
                id={id}
                level={level}
                expanded={hasChildItems && isExpanded}
                branchWidth={hasChildItems ? 12 : 16}
                direction={direction}
              />
              <span className="flex shrink-0 items-center gap-1">
                {hasChildItems ? (
                  <AriaButton
                    slot="chevron"
                    isDisabled={isDisabled}
                    className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-(--btv-icon-tertiary) outline-none transition-colors hover:text-(--btv-icon-primary) data-[focus-visible]:ring-2 data-[focus-visible]:ring-(--btv-focus-ring)"
                  >
                    <RiArrowRightSLine
                      aria-hidden
                      className={cx(
                        "size-4 opacity-50 transition-transform duration-150 motion-reduce:transition-none",
                        isExpanded ? "rotate-90" : direction === "rtl" && "rotate-180",
                      )}
                    />
                  </AriaButton>
                ) : (
                  <span aria-hidden className={cx("h-5 shrink-0", level > 1 ? "w-2" : "w-5")} />
                )}
                {Icon && (
                  <Icon
                    aria-hidden
                    className={cx(
                      "size-4 shrink-0 opacity-60",
                      hasChildItems ? "text-(--btv-icon-primary)" : "text-(--btv-icon-secondary)",
                      iconClassName,
                    )}
                  />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-start">
                <bdi>{label}</bdi>
              </span>
              {trailingContent != null && (
                <span className="btv-text-caption-1 ms-auto shrink-0 text-(--btv-text-tertiary)">{trailingContent}</span>
              )}
            </>
          );
        }}
      </TreeItemContent>
      {children}
    </AriaTreeItem>
  );
}

export { Collection as TreeViewCollection } from "react-aria-components";

const TREE_VIEW_RENDERER = {
  ...DefaultCollectionRenderer,
  CollectionRoot: AnimatedTreeCollection,
};

function AnimatedTreeCollection({ collection, ...props }: ComponentProps<typeof DefaultCollectionRenderer.CollectionRoot>) {
  const state = useContext(TreeStateContext);
  if (!state) return <DefaultCollectionRenderer.CollectionRoot collection={collection} {...props} />;

  return (
    <AnimatePresence initial={false}>
      {Array.from(collection)
        .filter((node) => node.type !== "content")
        .map((node) => (
          <AnimatedTreeRow key={node.key} state={state}>
            {node.render?.(node)}
          </AnimatedTreeRow>
        ))}
    </AnimatePresence>
  );
}

type TreeState = NonNullable<ContextType<typeof TreeStateContext>>;

function TreeGuides({
  state,
  id,
  level,
  expanded,
  branchWidth,
  direction,
}: {
  state: TreeState;
  id: Key;
  level: number;
  expanded: boolean;
  branchWidth: number;
  direction: "ltr" | "rtl";
}) {
  const node = state.collection.getItem(id);
  if (!node) return null;

  const continuingLevels: number[] = [];
  let ancestor = node.parentKey != null ? state.collection.getItem(node.parentKey) : null;
  let ancestorLevel = level - 1;
  while (ancestor) {
    if (ancestor.type === "item") {
      if (ancestorLevel > 1 && ancestor.nextKey != null) continuingLevels.push(ancestorLevel - 2);
      ancestorLevel--;
    }
    ancestor = ancestor.parentKey != null ? state.collection.getItem(ancestor.parentKey) : null;
  }

  const axis = (depth: number) => `calc(1.125rem + ${depth} * 1.25rem)`;

  return (
    <span
      aria-hidden
      data-tree-view-guides
      className="pointer-events-none absolute inset-0 text-(--btv-icon-quaternary) group-data-[show-guides=false]/tree-view:hidden"
    >
      {continuingLevels.map((depth) => (
        <span key={depth} data-tree-view-trunk className="absolute -inset-y-px w-px bg-current" style={{ insetInlineStart: axis(depth) }} />
      ))}
      {level > 1 && (
        <span data-tree-view-branch className="absolute -inset-y-px" style={{ insetInlineStart: axis(level - 2), width: branchWidth }}>
          <span className="absolute start-0 top-0 w-px bg-current" style={{ bottom: "calc(50% + 6px)" }} />
          <svg
            width={branchWidth}
            height="7"
            viewBox={`0 0 ${branchWidth} 7`}
            fill="none"
            className={cx("absolute start-0", direction === "rtl" && "-scale-x-100")}
            style={{ top: "calc(50% - 6px)" }}
          >
            <path d={`M0.5 0 Q0.5 6 6.5 6 H${branchWidth - 0.5}`} stroke="currentColor" strokeWidth="1" />
          </svg>
          {node.nextKey != null && (
            <span data-tree-view-tail className="absolute start-0 bottom-0 w-px bg-current" style={{ top: "calc(50% - 6px)" }} />
          )}
        </span>
      )}
      {expanded && (
        <span
          data-tree-view-bridge
          className="absolute -bottom-px w-px bg-current"
          style={{ insetInlineStart: axis(level - 1), top: "calc(50% + 8px)" }}
        />
      )}
    </span>
  );
}

function AnimatedTreeRow({ state, children }: { state: TreeState; children: ReactNode }) {
  const isPresent = useIsPresent();
  const reduceMotion = useReducedMotion();
  const [lastPresentState, setLastPresentState] = useState(state);
  if (isPresent && lastPresentState !== state) setLastPresentState(state);

  return (
    <motion.div
      role="presentation"
      className="relative min-w-0 shrink-0 overflow-hidden"
      data-tree-view-exiting={!isPresent || undefined}
      aria-hidden={!isPresent || undefined}
      inert={!isPresent}
      initial={reduceMotion ? false : { height: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, y: -4, filter: "blur(4px)" }}
      animate={{ height: "auto", paddingTop: 1, paddingBottom: 1, opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{
        height: 0,
        paddingTop: 0,
        paddingBottom: 0,
        opacity: 0,
        y: reduceMotion ? 0 : -4,
        filter: reduceMotion ? "blur(0px)" : "blur(4px)",
      }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <TreeStateContext.Provider value={isPresent ? state : lastPresentState}>{children}</TreeStateContext.Provider>
    </motion.div>
  );
}
