import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import { createContext, use } from "react";
import { Button as PrimitiveButton } from "react-aria-components/Button";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { Group } from "react-aria-components/Group";
import {
  type CellProps,
  type ColumnProps,
  type ColumnResizerProps,
  type TableHeaderProps as HeaderProps,
  type RowProps,
  type TableBodyProps,
  type TableFooterProps,
  type TableProps as TablePrimitiveProps,
  Cell,
  Collection,
  Column,
  ColumnResizer as ColumnResizerPrimitive,
  ResizableTableContainer,
  Row,
  TableBody as TableBodyPrimitive,
  TableFooter as TableFooterPrimitive,
  TableHeader as TableHeaderPrimitive,
  Table as TablePrimitive,
  useTableOptions,
} from "react-aria-components/Table";
import { Checkbox, CheckboxField } from "./checkbox";
import { cn, cx, twJoin } from "./primitive";

export interface TableProps extends Omit<TablePrimitiveProps, "className"> {
  allowResize?: boolean;
  className?: string;
  bleed?: boolean;
  grid?: boolean;
  striped?: boolean;
  ref?: React.Ref<HTMLTableElement>;
}

const TableContext = createContext<TableProps>({
  allowResize: false,
});

const useTableContext = () => use(TableContext);

export function Root(props: TableProps) {
  return (
    <TablePrimitive
      className="w-full min-w-full caption-bottom text-sm/6 outline-hidden [--table-selected-background:var(--color-secondary)]/50"
      {...props}
    />
  );
}

export function Table({
  allowResize,
  className,
  bleed = false,
  grid = false,
  striped = false,
  ref,
  ...props
}: TableProps) {
  return (
    <TableContext.Provider value={{ allowResize, bleed, grid, striped }}>
      <div className="flow-root">
        <div
          className={cn(
            "relative overflow-x-auto whitespace-nowrap [--gutter:1rem] [--gutter-y:--spacing(2)] has-data-[slot=table-resizable-container]:overflow-auto",
            className,
          )}
        >
          <div
            className={twJoin(
              "inline-block min-w-full align-middle",
              !bleed && "sm:px-1",
            )}
          >
            {allowResize ? (
              <ResizableTableContainer data-slot="table-resizable-container">
                <Root ref={ref} {...props} />
              </ResizableTableContainer>
            ) : (
              <Root {...props} ref={ref} />
            )}
          </div>
        </div>
      </div>
    </TableContext.Provider>
  );
}

export function ColumnResizer({ className, ...props }: ColumnResizerProps) {
  return (
    <ColumnResizerPrimitive
      {...props}
      className={cx(
        "data-[resizable-direction=left]:cursor-e-resize data-[resizable-direction=right]:cursor-w-resize data-[resizable-direction=both]:cursor-ew-resize [&[data-resizing]>div]:bg-primary absolute end-0 top-0 bottom-0 grid w-px touch-none place-content-center px-1",
        className,
      )}
    >
      <div className="bg-border h-full w-px py-(--gutter-y)" />
    </ColumnResizerPrimitive>
  );
}

export function TableBody<T extends object>({
  renderEmptyState,
  ...props
}: TableBodyProps<T>) {
  return (
    <TableBodyPrimitive
      data-slot="table-body"
      renderEmptyState={(state) => (
        <>
          {renderEmptyState ? (
            renderEmptyState(state)
          ) : (
            <div
              aria-hidden
              className="relative flex h-72 items-center justify-center md:h-96"
            >
              <div
                aria-hidden
                className="border-border/50 absolute top-1/2 m-auto grid size-15 -translate-y-1/2 place-content-center rounded-full border md:size-20"
              >
                <svg
                  aria-hidden
                  xmlns="http://www.w3.org/2000/svg"
                  className="size-8"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M4.69098 5.27849C5.13311 4.48897 5.96736 4 6.87225 4H17.1278C18.0326 4 18.8669 4.48898 19.309 5.27849L22.6813 11.3004C22.8903 11.6736 23 12.0941 23 12.5219V17.5C23 18.8807 21.8807 20 20.5 20H3.5C2.11929 20 1 18.8807 1 17.5V12.5219C1 12.0941 1.10974 11.6736 1.31874 11.3004L4.69098 5.27849ZM22 13H16.5C16.0279 13 15.5833 13.2223 15.3 13.6L15 14C14.5279 14.6295 13.7869 15 13 15H11C10.2131 15 9.47214 14.6295 9 14L8.7 13.6C8.41672 13.2223 7.97214 13 7.5 13H2V17.5C2 18.3284 2.67157 19 3.5 19H20.5C21.3284 19 22 18.3284 22 17.5V13Z"
                    fill="currentColor"
                  />
                </svg>

                <svg
                  aria-hidden
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-muted-foreground/50 absolute -top-20 size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M16.5 5.5H18.5C19.6046 5.5 20.5 6.39543 20.5 7.5V10.5M3.5 7.5V5.5C3.5 4.39543 4.39543 3.5 5.5 3.5H14.5C15.6046 3.5 16.5 4.39543 16.5 5.5V10.5M3.5 7.5V7.5C2.94772 7.5 2.5 7.94772 2.5 8.5V18.5C2.5 19.6046 3.39543 20.5 4.5 20.5H19.5C20.6046 20.5 21.5 19.6046 21.5 18.5V11.5C21.5 10.9477 21.0523 10.5 20.5 10.5V10.5M3.5 7.5H7.42157C7.95201 7.5 8.46071 7.71071 8.83579 8.08579L10.6642 9.91421C11.0393 10.2893 11.548 10.5 12.0784 10.5H16.5M20.5 10.5H16.5"
                    stroke="currentColor"
                    strokeLinejoin="round"
                  />
                </svg>

                <svg
                  aria-hidden
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-muted-foreground/80 absolute -start-10 top-0 size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M12.5 19.5H4.5C3.39543 19.5 2.5 18.6046 2.5 17.5V5.5C2.5 4.39543 3.39543 3.5 4.5 3.5H8.92963C9.59834 3.5 10.2228 3.8342 10.5937 4.3906L11.4063 5.6094C11.7772 6.1658 12.4017 6.5 13.0704 6.5H19.5C20.6046 6.5 21.5 7.39543 21.5 8.5V10.5M18.5 13.5V16.5M18.5 16.5V19.5M18.5 16.5H15.5M18.5 16.5H21.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <svg
                  aria-hidden
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-muted-foreground/70 absolute -start-20 top-16 size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M20.4729 15.5H17.5C16.3954 15.5 15.5 16.3954 15.5 17.5V20.4729M20.4729 15.5C20.4908 15.3922 20.5 15.2823 20.5 15.1716V5.5C20.5 4.39543 19.6046 3.5 18.5 3.5H5.5C4.39543 3.5 3.5 4.39543 3.5 5.5V18.5C3.5 19.6046 4.39543 20.5 5.5 20.5H15.1716C15.2823 20.5 15.3922 20.4908 15.5 20.4729M20.4729 15.5C20.4048 15.9086 20.211 16.289 19.9142 16.5858L16.5858 19.9142C16.289 20.211 15.9086 20.4048 15.5 20.4729M8.5 8.5H15.5M8.5 12.5H11.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <svg
                  aria-hidden
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-muted-foreground/50 absolute -end-24 top-16 size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M8.5 13.5H12.5M8.5 17.5H15.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13 3V7C13 8.10457 13.8954 9 15 9H19"
                    stroke="currentColor"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.5 2.5H12.1716C12.702 2.5 13.2107 2.71071 13.5858 3.08579L18.9142 8.41421C19.2893 8.78929 19.5 9.29799 19.5 9.82843V19.5C19.5 20.6046 18.6046 21.5 17.5 21.5H6.5C5.39543 21.5 4.5 20.6046 4.5 19.5V4.5C4.5 3.39543 5.39543 2.5 6.5 2.5Z"
                    stroke="currentColor"
                  />
                </svg>

                <svg
                  aria-hidden
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-muted-foreground/80 absolute start-24 top-0 size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M9.5 4.5V8.5H21.5M9.5 4.5H4.5C3.39543 4.5 2.5 5.39543 2.5 6.5V17.5C2.5 18.6046 3.39543 19.5 4.5 19.5H19.5C20.6046 19.5 21.5 18.6046 21.5 17.5V8.5M9.5 4.5H15.5M21.5 8.5V6.5C21.5 5.39543 20.6046 4.5 19.5 4.5H15.5M15.5 4.5V8.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <svg
                  aria-hidden
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-muted-foreground/80 absolute -end-20 -top-20 size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M20.5 11V8.5C20.5 7.39543 19.6046 6.5 18.5 6.5H12.5352C12.2008 6.5 11.8886 6.3329 11.7031 6.0547L10.5937 4.3906C10.2228 3.8342 9.59834 3.5 8.92963 3.5H4.5C3.39543 3.5 2.5 4.39543 2.5 5.5V17.784C2.5 18.7317 3.26829 19.5 4.21601 19.5M20.5 11H9.49648C8.60926 11 7.82809 11.5845 7.57774 12.4357L5.8623 18.2682C5.6475 18.9985 4.97725 19.5 4.21601 19.5M20.5 11H20.9135C21.5811 11 22.0613 11.6417 21.8729 12.2822L20.1723 18.0643C19.9219 18.9155 19.1407 19.5 18.2535 19.5H4.21601"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <i
                className="border-border/40 absolute top-1/2 m-auto size-30 -translate-y-1/2 rounded-full border md:size-40"
                aria-hidden
              />
              <i
                className="border-border/30 absolute top-1/2 m-auto size-45 -translate-y-1/2 rounded-full border md:size-60"
                aria-hidden
              />
              <i
                className="border-border/20 absolute top-1/2 m-auto size-60 -translate-y-1/2 rounded-full border md:size-80"
                aria-hidden
              />
              <i
                className="border-border/10 absolute top-1/2 m-auto size-80 -translate-y-1/2 rounded-full border md:size-96"
                aria-hidden
              />

              <div className="absolute top-[68%] space-y-0.5 px-2 text-center">
                <h3 className="text-lg font-semibold text-foreground">
                  No data found
                </h3>
                <p className="text-sm text-muted-foreground">
                  No information is currently available in this section.
                </p>
              </div>
            </div>
          )}
        </>
      )}
      {...props}
    />
  );
}

export interface TableColumnProps extends ColumnProps {
  isResizable?: boolean;
}

export function TableColumn({
  isResizable = false,
  className,
  ...props
}: TableColumnProps) {
  const { bleed, grid } = useTableContext();
  return (
    <Column
      data-slot="table-column"
      {...props}
      className={cx(
        [
          "text-muted-foreground text-start font-medium",
          "data-[allows-sorting]:cursor-pointer data-[dragging]:cursor-grabbing relative outline-hidden",
          "px-4 py-(--gutter-y)",
          "first:ps-(--gutter,--spacing(2)) last:pe-(--gutter,--spacing(2))",
          !bleed && "sm:first:ps-1 sm:last:pe-1",
          grid && "border-l first:border-l-0",
          isResizable && "truncate overflow-hidden",
        ],
        className,
      )}
    >
      {(values) => (
        <Group
          role="presentation"
          tabIndex={-1}
          className="inline-flex items-center gap-2 **:[svg]:shrink-0"
        >
          {typeof props.children === "function"
            ? props.children(values)
            : props.children}
          {values.allowsSorting && (
            <span
              className={twJoin(
                "bg-secondary text-foreground grid size-[1.15rem] flex-none shrink-0 place-content-center rounded *:[svg]:size-3.5 *:[svg]:shrink-0 *:[svg]:transition-transform *:[svg]:duration-200",
                values.isHovered ? "bg-secondary-foreground/10" : "",
              )}
            >
              <ChevronDownIcon
                className={
                  values.sortDirection === "ascending" ? "rotate-180" : ""
                }
              />
            </span>
          )}
          {isResizable && <ColumnResizer />}
        </Group>
      )}
    </Column>
  );
}

export interface TableHeaderProps<T extends object> extends HeaderProps<T> {
  ref?: React.Ref<HTMLTableSectionElement>;
}

export function TableHeader<T extends object>({
  children,
  ref,
  columns,
  className,
  ...props
}: TableHeaderProps<T>) {
  const { bleed } = useTableContext();
  const { selectionBehavior, selectionMode, allowsDragging } = useTableOptions();
  return (
    <TableHeaderPrimitive
      ref={ref}
      data-slot="table-header"
      className={cx("border-b", className)}
      {...props}
    >
      {allowsDragging && (
        <Column
          data-slot="table-column"
          width={36}
          minWidth={36}
          style={{ width: 36 }}
          className={cn(
            "first:ps-(--gutter,--spacing(2))",
            !bleed && "sm:last:pe-1 sm:first:ps-1",
          )}
        />
      )}
      {selectionBehavior === "toggle" && (
        <Column
          data-slot="table-column"
          width={36}
          minWidth={36}
          focusMode="child"
          allowsArrowNavigation
          style={{ width: 36 }}
          className={cn(
            "first:ps-(--gutter,--spacing(2))",
            !bleed && "sm:last:pe-1 sm:first:ps-1",
          )}
        >
          {selectionMode === "multiple" && (
            <CheckboxField className="gap-x-0">
              <Checkbox slot="selection" className="col-span-1" />
            </CheckboxField>
          )}
        </Column>
      )}
      <Collection items={columns}>{children}</Collection>
    </TableHeaderPrimitive>
  );
}

export interface TableRowProps<T extends object> extends RowProps<T> {
  ref?: React.Ref<HTMLTableRowElement>;
}

export function TableRow<T extends object>({
  children,
  className,
  columns,
  id,
  ref,
  ...props
}: TableRowProps<T>) {
  const { selectionBehavior, allowsDragging } = useTableOptions();
  const { striped } = useTableContext();
  return (
    <Row
      ref={ref}
      data-slot="table-row"
      id={id}
      {...props}
      className={composeRenderProps(
        className,
        (
          classNameValue,
          {
            isSelected,
            selectionMode,
            isFocusVisibleWithin,
            isDragging,
            isDisabled,
            isFocusVisible,
          },
        ) =>
          cn(
            "group relative cursor-default outline outline-transparent",
            isFocusVisible &&
              "bg-primary/5 outline-primary ring-3 ring-ring/20 hover:bg-primary/10",
            isDragging &&
              "cursor-grabbing bg-primary/10 text-foreground opacity-60 outline-primary",
            isSelected &&
              "bg-(--table-selected-background) text-foreground hover:bg-(--table-selected-background)/50",
            striped && "even:bg-muted",
            (props.href || props.onAction || selectionMode === "multiple") &&
              "hover:bg-(--table-selected-background) hover:text-foreground",
            (props.href || props.onAction || selectionMode === "multiple") &&
              isFocusVisibleWithin &&
              "bg-(--table-selected-background)/50 data-[selected]:bg-(--table-selected-background)/50 text-foreground",
            isDisabled && "opacity-50",
            classNameValue,
          ),
      )}
    >
      {allowsDragging && (
        <TableCell className="px-0">
          <PrimitiveButton
            slot="drag"
            className="focus-visible:ring-ring grid cursor-grab place-content-center rounded-xs px-2 text-muted-foreground outline-hidden hover:text-foreground focus-visible:ring active:cursor-grabbing"
          >
            <svg
              aria-hidden
              xmlns="http://www.w3.org/2000/svg"
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx={9} cy={12} r={1} />
              <circle cx={9} cy={5} r={1} />
              <circle cx={9} cy={19} r={1} />
              <circle cx={15} cy={12} r={1} />
              <circle cx={15} cy={5} r={1} />
              <circle cx={15} cy={19} r={1} />
            </svg>
          </PrimitiveButton>
        </TableCell>
      )}
      {selectionBehavior === "toggle" && (
        <TableCell focusMode="child" allowsArrowNavigation className="px-0">
          <CheckboxField className="gap-x-0">
            <Checkbox slot="selection" className="col-span-1" />
          </CheckboxField>
        </TableCell>
      )}
      <Collection items={columns}>{children}</Collection>
    </Row>
  );
}

export interface TableCellProps extends CellProps {
  ref?: React.Ref<HTMLTableCellElement>;
}

export function TableCell({ className, ref, ...props }: TableCellProps) {
  const { allowResize, bleed, grid, striped } = useTableContext();
  return (
    <Cell
      ref={ref}
      data-slot="table-cell"
      {...props}
      className={cx(
        twJoin(
          "group group-has-data-focus-visible-within:text-foreground px-4 py-(--gutter-y) align-middle outline-hidden first:ps-(--gutter,--spacing(2)) last:pe-(--gutter,--spacing(2))",
          !striped && "border-b",
          grid && "border-l first:border-l-0",
          !bleed && "sm:first:ps-1 sm:last:pe-1",
          allowResize && "truncate overflow-hidden",
        ),
        className,
      )}
      style={({ hasChildItems, isTreeColumn, level }) => ({
        paddingInlineStart: isTreeColumn
          ? 4 + (hasChildItems ? 0 : 24) + (level - 1) * 20
          : undefined,
      })}
    >
      {composeRenderProps(
        props.children,
        (children, { hasChildItems, isTreeColumn, isExpanded, isDisabled }) => (
          <div className={isTreeColumn ? "flex items-center" : undefined}>
            {hasChildItems && isTreeColumn && (
              <PrimitiveButton
                slot="chevron"
                className={twJoin(
                  isDisabled && "opacity-50",
                  "text-foreground hover:bg-secondary mr-2 grid size-[1.15rem] flex-none shrink-0 place-content-center rounded",
                )}
              >
                <ChevronRightIcon
                  className={twJoin(
                    "size-4 transition-transform duration-200",
                    isExpanded && "rotate-90",
                  )}
                />
              </PrimitiveButton>
            )}
            {children}
          </div>
        ),
      )}
    </Cell>
  );
}

export function TableFooter<T extends object>({
  className,
  ...props
}: TableFooterProps<T>) {
  return (
    <TableFooterPrimitive
      className={cn("**:font-semibold", className)}
      {...props}
    />
  );
}
