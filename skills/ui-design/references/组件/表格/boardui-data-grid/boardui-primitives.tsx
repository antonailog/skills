import React, { forwardRef } from "react";
import {
  Button as AriaButton,
  Checkbox as AriaCheckbox,
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Popover as AriaPopover,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type Key,
} from "react-aria-components";
import {
  RiArrowDownSLine,
  RiCheckLine,
  RiCloseLine,
  RiSubtractLine,
} from "@remixicon/react";
import { cn } from "@/lib/utils";

export const cx = cn;

export function useDirection(): "ltr" | "rtl" {
  return "ltr";
}

export const buttonStyles = {
  base: "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--boardui-border-focus) disabled:cursor-not-allowed disabled:opacity-45",
  size: {
    small: "h-8 px-2.5 text-[13px]",
    medium: "h-9 px-3 text-sm",
  },
  iconOnlySize: {
    small: "size-8 px-0",
    medium: "size-9 px-0",
  },
  variant: {
    primary:
      "bg-(--boardui-text-primary) text-(--boardui-bg-primary) hover:opacity-90",
    secondary:
      "border border-(--boardui-border-button) bg-(--boardui-bg-primary) text-(--boardui-text-primary) hover:bg-(--boardui-bg-secondary)",
    ghost:
      "bg-transparent text-(--boardui-text-secondary) hover:bg-(--boardui-bg-secondary-hover)",
  },
  icon: {
    small: "size-4 shrink-0",
    medium: "size-4 shrink-0",
  },
};

interface BoardButtonProps {
  variant?: "primary" | "secondary" | "ghost";
  size?: "small" | "medium";
  iconOnly?: boolean;
  leadingIcon?: React.ComponentType<{ className?: string }>;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
  children?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, BoardButtonProps>(
  function Button(
    {
      variant = "secondary",
      size = "small",
      iconOnly,
      leadingIcon: Icon,
      className,
      disabled,
      onClick,
      "aria-label": ariaLabel,
      children,
      ...rest
    },
    ref,
  ) {
    return (
      <AriaButton
        ref={ref}
        isDisabled={disabled}
        onPress={onClick}
        aria-label={ariaLabel}
        className={cn(
          buttonStyles.base,
          buttonStyles.size[size],
          iconOnly && buttonStyles.iconOnlySize[size],
          buttonStyles.variant[variant],
          className,
        )}
        {...rest}
      >
        {Icon && <Icon className={buttonStyles.icon[size]} aria-hidden="true" />}
        {children}
      </AriaButton>
    );
  },
);

export const CloseButton = forwardRef<
  HTMLButtonElement,
  {
    size?: "2xs" | "xs" | "sm";
    onClick?: () => void;
    "aria-label"?: string;
    className?: string;
  }
>(function CloseButton(
  { onClick, "aria-label": ariaLabel, className, ...rest },
  ref,
) {
  return (
    <AriaButton
      ref={ref}
      aria-label={ariaLabel}
      onPress={onClick}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-(--boardui-text-tertiary) transition-colors outline-none hover:bg-(--boardui-bg-secondary-hover) hover:text-(--boardui-text-primary) focus-visible:ring-2 focus-visible:ring-(--boardui-border-focus)",
        className,
      )}
      {...rest}
    >
      <RiCloseLine className="size-3.5" aria-hidden="true" />
    </AriaButton>
  );
});

export function Checkbox({
  isSelected,
  isIndeterminate,
  isDisabled,
  onChange,
  "aria-label": ariaLabel,
  className,
  children,
}: {
  isSelected?: boolean;
  isIndeterminate?: boolean;
  isDisabled?: boolean;
  onChange?: (selected: boolean) => void;
  "aria-label"?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <AriaCheckbox
      isSelected={isSelected}
      isIndeterminate={isIndeterminate}
      isDisabled={isDisabled}
      onChange={onChange}
      aria-label={ariaLabel}
      className={cn(
        "group inline-flex cursor-pointer items-center gap-2 text-[13px] text-(--boardui-text-primary) outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45",
        className,
      )}
    >
      {({ isSelected: checked, isIndeterminate: indet }) => (
        <>
          <span
            className={cn(
              "flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors",
              checked || indet
                ? "border-(--boardui-text-primary) bg-(--boardui-text-primary) text-(--boardui-bg-primary)"
                : "border-(--boardui-border-button) bg-(--boardui-bg-primary)",
            )}
          >
            {indet ? (
              <RiSubtractLine className="size-3" aria-hidden="true" />
            ) : checked ? (
              <RiCheckLine className="size-3" aria-hidden="true" />
            ) : null}
          </span>
          {children && <span className="truncate">{children}</span>}
        </>
      )}
    </AriaCheckbox>
  );
}

export function TooltipTrigger({ children }: { children: React.ReactNode }) {
  return (
    <AriaTooltipTrigger delay={350} closeDelay={0}>
      {children}
    </AriaTooltipTrigger>
  );
}

export function Tooltip({ children }: { children: React.ReactNode }) {
  return (
    <AriaTooltip
      offset={6}
      className="z-50 rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium text-white shadow-md dark:bg-neutral-100 dark:text-neutral-900"
    >
      {children}
    </AriaTooltip>
  );
}

export function Dropdown({ children }: { children: React.ReactNode }) {
  return <AriaDialogTrigger>{children}</AriaDialogTrigger>;
}

export function DropdownTrigger({
  children,
  className,
  "aria-label": ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <AriaButton aria-label={ariaLabel} className={className}>
      {children}
    </AriaButton>
  );
}

export function DropdownPopover({
  children,
  className,
  dialogClassName,
  "aria-label": ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  dialogClassName?: string;
  "aria-label"?: string;
}) {
  return (
    <AriaPopover
      offset={6}
      placement="bottom end"
      className={cn(
        "boardui-dg-scope z-50 min-w-44 rounded-xl border border-(--boardui-border-button) bg-(--boardui-bg-primary) text-(--boardui-text-primary) shadow-lg outline-none",
        className,
      )}
    >
      <AriaDialog
        aria-label={ariaLabel}
        className={cn("flex flex-col outline-none", dialogClassName)}
      >
        {children}
      </AriaDialog>
    </AriaPopover>
  );
}

export function DropdownGroup({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      {label && (
        <div className="px-2 py-1 text-[11px] font-medium text-(--boardui-text-tertiary)">
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

export function DropdownItem({
  children,
  selected,
  onSelect,
  className,
}: {
  children: React.ReactNode;
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-lg text-left text-[13px] text-(--boardui-text-primary) transition-colors outline-none hover:bg-(--boardui-bg-secondary-hover) focus-visible:bg-(--boardui-bg-secondary-hover)",
        selected && "bg-(--boardui-bg-secondary) font-medium",
        className,
      )}
    >
      {children}
    </button>
  );
}

export interface BoardInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  leadingIcon?: React.ComponentType<{ className?: string }>;
  size?: "small" | "medium";
  className?: string;
  fieldClassName?: string;
  onBlur?: () => void;
  "aria-label"?: string;
}

export const Input = forwardRef<HTMLInputElement, BoardInputProps>(
  function Input(
    {
      value,
      onChange,
      placeholder,
      type = "text",
      leadingIcon: Icon,
      size = "medium",
      className,
      fieldClassName,
      onBlur,
      "aria-label": ariaLabel,
    },
    ref,
  ) {
    return (
      <div className={cn("flex items-center", className)}>
        <div
          className={cn(
            "flex w-full items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-[13px] text-(--boardui-text-primary) ring-1 ring-(--boardui-border-button) focus-within:ring-2 focus-within:ring-(--boardui-border-focus)",
            size === "small" ? "h-8" : "h-8",
            fieldClassName,
          )}
        >
          {Icon && (
            <Icon
              className="size-4 shrink-0 text-(--boardui-text-tertiary)"
              aria-hidden="true"
            />
          )}
          <input
            ref={ref}
            type={type}
            value={value}
            placeholder={placeholder}
            aria-label={ariaLabel}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            className="w-full min-w-0 bg-transparent text-[13px] text-(--boardui-text-primary) outline-none placeholder:text-(--boardui-text-tertiary)"
          />
        </div>
      </div>
    );
  },
);

export function SegmentedControl({
  selectedKeys,
  onSelectionChange,
  className,
  "aria-label": ariaLabel,
  children,
}: {
  selectedKeys: Iterable<Key>;
  onSelectionChange: (keys: Set<Key>) => void;
  className?: string;
  "aria-label"?: string;
  children: React.ReactNode;
}) {
  return (
    <AriaToggleButtonGroup
      aria-label={ariaLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      className={cn(
        "flex items-center gap-0.5 rounded-lg bg-(--boardui-bg-secondary) p-0.5",
        className,
      )}
    >
      {children}
    </AriaToggleButtonGroup>
  );
}

export function SegmentedControlItem({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <AriaToggleButton
      id={id}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center rounded-md px-2 py-1 text-xs font-medium text-(--boardui-text-secondary) transition-colors outline-none hover:text-(--boardui-text-primary) data-[selected]:bg-(--boardui-bg-primary) data-[selected]:text-(--boardui-text-primary) data-[selected]:shadow-xs",
        className,
      )}
    >
      {children}
    </AriaToggleButton>
  );
}

export function Select({
  selectedKey,
  onSelectionChange,
  autoFocus,
  className,
  triggerClassName,
  popoverClassName,
  "aria-label": ariaLabel,
  children,
}: {
  selectedKey: string;
  onSelectionChange: (key: Key | null) => void;
  autoFocus?: boolean;
  size?: "sm" | "md";
  className?: string;
  triggerClassName?: string;
  popoverClassName?: string;
  "aria-label"?: string;
  children: React.ReactNode;
}) {
  return (
    <AriaSelect
      aria-label={ariaLabel}
      selectedKey={selectedKey}
      onSelectionChange={onSelectionChange}
      className={cn("w-full", className)}
    >
      <AriaButton
        autoFocus={autoFocus}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-1 text-left text-[13px] text-(--boardui-text-primary) outline-none",
          triggerClassName,
        )}
      >
        <AriaSelectValue className="truncate" />
        <RiArrowDownSLine
          className="size-4 shrink-0 text-(--boardui-text-tertiary)"
          aria-hidden="true"
        />
      </AriaButton>
      <AriaPopover
        offset={4}
        className={cn(
          "boardui-dg-scope z-50 min-w-(--trigger-width) rounded-xl border border-(--boardui-border-button) bg-(--boardui-bg-primary) shadow-lg outline-none",
          popoverClassName,
        )}
      >
        <AriaListBox className="max-h-56 overflow-y-auto outline-none">
          {children}
        </AriaListBox>
      </AriaPopover>
    </AriaSelect>
  );
}

export function SelectItem({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <AriaListBoxItem
      id={id}
      className={cn(
        "flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-(--boardui-text-primary) outline-none data-[focused]:bg-(--boardui-bg-secondary-hover) data-[selected]:font-medium",
        className,
      )}
    >
      {({ isSelected }) => (
        <>
          <span className="truncate">{children}</span>
          {isSelected && (
            <RiCheckLine className="size-3.5 shrink-0" aria-hidden="true" />
          )}
        </>
      )}
    </AriaListBoxItem>
  );
}
