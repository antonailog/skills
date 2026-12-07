// 移植自 TypeCellOS/BlockNote packages/shadcn (MPL-2.0)
// 适配本项目 shadcn/ui (Radix) 组件与 @blocknote/react 0.57.0 Components 接口

import {
  type BlockSchema,
  type InlineContentSchema,
  mergeCSSClasses,
  type StyleSchema,
} from "@blocknote/core";
import {
  BlockNoteViewRaw,
  type ComponentProps,
  type Components,
  ComponentsContext,
  elementOverflow,
  mergeRefs,
  preventFocusOnTap,
  usePortalElement,
} from "@blocknote/react";
import { Check, ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import {
  DropdownMenu as RadixDropdownMenu,
  Popover as RadixPopover,
  Select as RadixSelect,
  Toggle as RadixToggle,
  Tooltip as RadixTooltip,
} from "radix-ui";
import {
  createContext,
  forwardRef,
  type HTMLAttributes,
  type MouseEvent,
  useContext,
  useEffect,
  useRef,
} from "react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { Badge as ShadCNBadge } from "@/ui/badge";
import { Button as ShadCNButton } from "@/ui/button";
import { Input as ShadCNInput } from "@/ui/input";
import { Label as ShadCNLabel } from "@/ui/label";
import { Skeleton } from "@/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";

/* ---------------- Toolbar ---------------- */

const Toolbar = forwardRef<
  HTMLDivElement,
  ComponentProps["Generic"]["Toolbar"]["Root"]
>((props, ref) => {
  const {
    className,
    "aria-label": ariaLabel,
    children,
    onMouseEnter,
    onMouseLeave,
    variant,
  } = props;

  return (
    <div
      className={cn(
        "bg-popover text-popover-foreground flex h-fit items-center gap-0.5 rounded-lg border p-1 shadow-md",
        variant === "action-toolbar" ? "w-fit" : "",
        className,
      )}
      role="toolbar"
      aria-label={ariaLabel}
      ref={ref}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </div>
  );
});

const ToolbarButton = forwardRef<
  HTMLButtonElement,
  ComponentProps["Generic"]["Toolbar"]["Button"] &
    HTMLAttributes<HTMLButtonElement>
>((props, ref) => {
  const {
    className,
    children,
    mainTooltip,
    secondaryTooltip,
    icon,
    isSelected,
    isDisabled,
    onClick,
    label,
    variant,
    onMouseDown: triggerMouseDown,
    ...rest
  } = props;

  const portalElement = usePortalElement();

  const handleMouseDown = (e: MouseEvent<HTMLButtonElement>) => {
    preventFocusOnTap(e);
    triggerMouseDown?.(e);
  };

  const buttonEl =
    isSelected === undefined ? (
      <ShadCNButton
        type="button"
        variant="ghost"
        size="sm"
        className={cn(
          "h-7 min-w-7 px-1.5 text-xs",
          variant === "compact" ? "h-6 min-w-6 p-0" : "",
          className,
        )}
        disabled={isDisabled}
        onClick={onClick}
        ref={ref}
        aria-label={label}
        {...rest}
        onMouseDown={handleMouseDown}
      >
        {icon}
        {children}
      </ShadCNButton>
    ) : (
      <RadixToggle.Root
        type="button"
        className={cn(
          "inline-flex h-7 min-w-7 items-center justify-center gap-1 rounded-md px-1.5 text-xs font-medium transition-colors",
          "hover:bg-accent hover:text-accent-foreground focus-visible:outline-none",
          "data-[state=on]:bg-accent data-[state=on]:text-accent-foreground",
          "disabled:pointer-events-none disabled:opacity-50",
          variant === "compact" ? "h-6 min-w-6 p-0" : "",
          className,
        )}
        aria-label={label}
        onClick={onClick}
        pressed={isSelected}
        disabled={isDisabled}
        ref={ref}
        {...rest}
        onMouseDown={handleMouseDown}
      >
        {icon}
        {children}
      </RadixToggle.Root>
    );

  if (!mainTooltip) {
    return buttonEl;
  }

  return (
    <RadixTooltip.Root delayDuration={200}>
      <RadixTooltip.Trigger asChild>{buttonEl}</RadixTooltip.Trigger>
      <RadixTooltip.Portal container={portalElement ?? undefined}>
        <RadixTooltip.Content
          sideOffset={6}
          className="bg-primary text-primary-foreground z-50 flex flex-col items-center rounded-md px-2.5 py-1 text-xs shadow-md"
        >
          <span>{mainTooltip}</span>
          {secondaryTooltip && (
            <span className="opacity-75">{secondaryTooltip}</span>
          )}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
});

const ToolbarSelect = forwardRef<
  HTMLDivElement,
  ComponentProps["FormattingToolbar"]["Select"]
>((props, ref) => {
  const { className, items, isDisabled, portalElement } = props;
  const selectedItem = items.find((p) => p.isSelected);
  if (!selectedItem) return null;

  return (
    <RadixSelect.Root
      value={selectedItem.text}
      onValueChange={(value) => {
        items.find((item) => item.text === value)?.onClick?.();
      }}
      disabled={isDisabled}
    >
      <RadixSelect.Trigger
        className="hover:bg-accent inline-flex h-7 items-center gap-1.5 rounded-md border-none bg-transparent px-2 text-xs font-medium outline-none"
        onMouseDown={preventFocusOnTap}
      >
        <span className="flex items-center gap-1">
          {selectedItem.icon}
          <RadixSelect.Value>{selectedItem.text}</RadixSelect.Value>
        </span>
        <ChevronDown className="size-3.5 opacity-60" />
      </RadixSelect.Trigger>
      <RadixSelect.Portal container={portalElement ?? undefined}>
        <RadixSelect.Content
          ref={ref}
          position="popper"
          sideOffset={6}
          className={cn(
            "bg-popover text-popover-foreground z-50 min-w-[140px] overflow-hidden rounded-md border p-1 shadow-md",
            className,
          )}
        >
          <RadixSelect.Viewport>
            {items.map((item) => (
              <RadixSelect.Item
                key={item.text}
                value={item.text}
                disabled={item.isDisabled}
                onMouseDown={preventFocusOnTap}
                className="focus:bg-accent focus:text-accent-foreground relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 pl-2 pr-7 text-xs outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
              >
                <span className="flex items-center gap-1.5">
                  {item.icon}
                  <RadixSelect.ItemText>{item.text}</RadixSelect.ItemText>
                </span>
                <RadixSelect.ItemIndicator className="absolute right-2 flex items-center">
                  <Check className="size-3.5" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
});

/* ---------------- Menu ---------------- */

const MenuPortalContext = createContext<HTMLElement | null>(null);

const Menu = (props: ComponentProps["Generic"]["Menu"]["Root"]) => {
  const { children, onOpenChange, portalElement, sub } = props;
  if (sub) {
    return (
      <RadixDropdownMenu.Sub onOpenChange={onOpenChange}>
        <MenuPortalContext.Provider value={portalElement}>
          {children}
        </MenuPortalContext.Provider>
      </RadixDropdownMenu.Sub>
    );
  }
  return (
    <RadixDropdownMenu.Root modal={false} onOpenChange={onOpenChange}>
      <MenuPortalContext.Provider value={portalElement}>
        {children}
      </MenuPortalContext.Provider>
    </RadixDropdownMenu.Root>
  );
};

const MenuTrigger = (props: ComponentProps["Generic"]["Menu"]["Trigger"]) => {
  const { children, sub } = props;
  if (sub) {
    return (
      <RadixDropdownMenu.SubTrigger className="focus:bg-accent focus:text-accent-foreground flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none">
        {children}
        <ChevronRight className="ml-auto size-4" />
      </RadixDropdownMenu.SubTrigger>
    );
  }
  return (
    <RadixDropdownMenu.Trigger asChild>{children}</RadixDropdownMenu.Trigger>
  );
};

const MenuDropdown = forwardRef<
  HTMLDivElement,
  ComponentProps["Generic"]["Menu"]["Dropdown"]
>((props, ref) => {
  const { className, children, sub } = props;
  const container = useContext(MenuPortalContext);
  const baseClass =
    "bg-popover text-popover-foreground z-50 min-w-[160px] overflow-y-auto rounded-md border p-1 shadow-md";

  if (sub) {
    return (
      <RadixDropdownMenu.Portal container={container ?? undefined}>
        <RadixDropdownMenu.SubContent
          ref={ref}
          className={cn(baseClass, className)}
        >
          {children}
        </RadixDropdownMenu.SubContent>
      </RadixDropdownMenu.Portal>
    );
  }

  return (
    <RadixDropdownMenu.Portal container={container ?? undefined}>
      <RadixDropdownMenu.Content
        ref={ref}
        sideOffset={4}
        className={cn(baseClass, className)}
      >
        {children}
      </RadixDropdownMenu.Content>
    </RadixDropdownMenu.Portal>
  );
});

const MenuItem = forwardRef<
  HTMLDivElement,
  ComponentProps["Generic"]["Menu"]["Item"]
>((props, ref) => {
  const { className, children, icon, checked, disabled, subTrigger, onClick } =
    props;

  if (subTrigger) {
    return (
      <>
        {icon}
        {children}
      </>
    );
  }

  if (checked !== undefined) {
    return (
      <RadixDropdownMenu.CheckboxItem
        ref={ref}
        checked={checked}
        disabled={disabled}
        onSelect={() => onClick?.()}
        onMouseDown={preventFocusOnTap}
        className={cn(
          "focus:bg-accent focus:text-accent-foreground relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 pl-7 pr-2 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
          className,
        )}
      >
        <RadixDropdownMenu.ItemIndicator className="absolute left-2 flex items-center">
          <Check className="size-3.5" />
        </RadixDropdownMenu.ItemIndicator>
        {icon}
        {children}
      </RadixDropdownMenu.CheckboxItem>
    );
  }

  return (
    <RadixDropdownMenu.Item
      ref={ref}
      disabled={disabled}
      onSelect={() => onClick?.()}
      onMouseDown={preventFocusOnTap}
      className={cn(
        "focus:bg-accent focus:text-accent-foreground relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
    >
      {icon}
      {children}
    </RadixDropdownMenu.Item>
  );
});

const MenuDivider = forwardRef<
  HTMLDivElement,
  ComponentProps["Generic"]["Menu"]["Divider"]
>(({ className }, ref) => (
  <RadixDropdownMenu.Separator
    ref={ref}
    className={cn("bg-border -mx-1 my-1 h-px", className)}
  />
));

const MenuLabel = forwardRef<
  HTMLDivElement,
  ComponentProps["Generic"]["Menu"]["Label"]
>(({ className, children }, ref) => (
  <RadixDropdownMenu.Label
    ref={ref}
    className={cn(
      "text-muted-foreground px-2 py-1.5 text-xs font-medium",
      className,
    )}
  >
    {children}
  </RadixDropdownMenu.Label>
));

const MenuButton = forwardRef<
  HTMLButtonElement,
  ComponentProps["Generic"]["Menu"]["Button"]
>((props, ref) => {
  const {
    className,
    children,
    icon,
    onClick,
    onDragEnd,
    onDragStart,
    draggable,
    label,
  } = props;
  return (
    <ShadCNButton
      type="button"
      variant="ghost"
      size="sm"
      className={cn("h-6 min-w-6 p-0 text-muted-foreground", className)}
      ref={ref}
      aria-label={label}
      onClick={onClick}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      draggable={draggable}
    >
      {icon}
      {children}
    </ShadCNButton>
  );
});

/* ---------------- Popover ---------------- */

const PopoverPortalContext = createContext<HTMLElement | null>(null);

const Popover = (props: ComponentProps["Generic"]["Popover"]["Root"]) => {
  const { children, open, onOpenChange, portalElement } = props;
  return (
    <RadixPopover.Root modal={false} open={open} onOpenChange={onOpenChange}>
      <PopoverPortalContext.Provider value={portalElement}>
        {children}
      </PopoverPortalContext.Provider>
    </RadixPopover.Root>
  );
};

const PopoverTrigger = forwardRef<
  HTMLButtonElement,
  ComponentProps["Generic"]["Popover"]["Trigger"]
>(({ children }, ref) => (
  <RadixPopover.Trigger ref={ref} asChild>
    {children}
  </RadixPopover.Trigger>
));

const PopoverContent = forwardRef<
  HTMLDivElement,
  ComponentProps["Generic"]["Popover"]["Content"]
>(({ className, variant, children }, ref) => {
  const container = useContext(PopoverPortalContext);
  return (
    <RadixPopover.Portal container={container ?? undefined}>
      <RadixPopover.Content
        ref={ref}
        sideOffset={8}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={cn(
          "bg-popover text-popover-foreground z-50 flex flex-col gap-2 rounded-md border p-3 shadow-md outline-none",
          variant === "panel-popover"
            ? "w-fit max-w-none border-none bg-transparent p-0 shadow-none"
            : "",
          className,
        )}
      >
        {children}
      </RadixPopover.Content>
    </RadixPopover.Portal>
  );
});

/* ---------------- SideMenu & TableHandle ---------------- */

const SideMenu = forwardRef<
  HTMLDivElement,
  ComponentProps["SideMenu"]["Root"]
>(({ className, children, ...rest }, ref) => (
  <div className={className} ref={ref} {...rest}>
    {children}
  </div>
));

const SideMenuButton = forwardRef<
  HTMLButtonElement,
  ComponentProps["SideMenu"]["Button"]
>((props, ref) => {
  const {
    className,
    children,
    icon,
    onClick,
    onDragEnd,
    onDragStart,
    draggable,
    label,
    ...rest
  } = props;
  return (
    <ShadCNButton
      type="button"
      variant="ghost"
      className={cn("text-muted-foreground hover:text-foreground", className)}
      ref={ref}
      aria-label={label}
      onClick={onClick}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      draggable={draggable}
      {...rest}
    >
      {icon}
      {children}
    </ShadCNButton>
  );
});

const TableHandle = forwardRef<
  HTMLButtonElement,
  ComponentProps["TableHandle"]["Root"]
>((props, ref) => {
  const {
    className,
    children,
    draggable,
    onDragStart,
    onDragEnd,
    style,
    label,
    ...rest
  } = props;
  return (
    <ShadCNButton
      type="button"
      variant="ghost"
      className={cn("h-fit w-fit p-0 text-muted-foreground", className)}
      ref={ref}
      aria-label={label}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      style={style}
      {...rest}
    >
      {children}
    </ShadCNButton>
  );
});

const ExtendButton = forwardRef<
  HTMLButtonElement,
  ComponentProps["TableHandle"]["ExtendButton"]
>(({ className, children, onMouseDown, onClick, ...rest }, ref) => (
  <ShadCNButton
    type="button"
    variant="ghost"
    className={cn(
      "h-full w-full p-0 text-muted-foreground",
      className?.includes("extend-button-add-remove-columns") ? "ml-1" : "mt-1",
      className?.includes("extend-button-editing")
        ? "bg-accent text-accent-foreground"
        : "",
      className,
    )}
    ref={ref}
    onClick={onClick}
    onMouseDown={onMouseDown}
    {...rest}
  >
    {children}
  </ShadCNButton>
));

/* ---------------- SuggestionMenu ---------------- */

const SuggestionMenu = forwardRef<
  HTMLDivElement,
  ComponentProps["SuggestionMenu"]["Root"]
>(({ className, children, id }, ref) => (
  <div
    id={id}
    role="listbox"
    className={cn(
      "bg-popover text-popover-foreground z-50 min-w-56 overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md",
      className,
    )}
    ref={ref}
  >
    {children}
  </div>
));

const SuggestionMenuItem = forwardRef<
  HTMLDivElement,
  ComponentProps["SuggestionMenu"]["Item"]
>(({ className, item, isSelected, onClick, id }, ref) => {
  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!itemRef.current || !isSelected) return;
    const container = itemRef.current.closest(
      ".bn-suggestion-menu, #ai-suggestion-menu",
    );
    if (!container) return;
    const overflow = elementOverflow(itemRef.current, container as HTMLElement);
    if (overflow !== "none") {
      itemRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [isSelected]);

  return (
    <div
      className={cn(
        "relative flex cursor-default select-none items-center gap-2.5 rounded-sm px-2 py-1.5 text-sm outline-none",
        "hover:bg-accent hover:text-accent-foreground",
        "aria-selected:bg-accent aria-selected:text-accent-foreground",
        item.size === "small" ? "gap-2 py-1" : "",
        className,
      )}
      ref={mergeRefs([ref, itemRef])}
      id={id}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      role="option"
      aria-selected={isSelected || undefined}
    >
      {item.icon && (
        <div
          className={cn(
            "bg-muted/70 text-foreground flex size-7 shrink-0 items-center justify-center rounded-md border",
            item.size === "small" ? "size-5 border-0 bg-transparent" : "",
          )}
          data-position="left"
        >
          {item.icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "truncate font-medium",
            item.size === "small" ? "text-xs" : "text-sm",
          )}
        >
          {item.title}
        </div>
        {item.subtext && item.size !== "small" && (
          <div className="text-muted-foreground truncate text-xs">
            {item.subtext}
          </div>
        )}
      </div>
      {item.badge && (
        <div data-position="right" className="shrink-0 text-xs">
          <ShadCNBadge variant="secondary" className="px-1.5 py-0 text-[10px]">
            {item.badge}
          </ShadCNBadge>
        </div>
      )}
    </div>
  );
});

const SuggestionMenuLabel = forwardRef<
  HTMLDivElement,
  ComponentProps["SuggestionMenu"]["Label"]
>(({ className, children }, ref) => (
  <div
    className={cn(
      "text-muted-foreground px-2 py-1.5 text-xs font-medium",
      className,
    )}
    ref={ref}
  >
    {children}
  </div>
));

const SuggestionMenuEmptyItem = forwardRef<
  HTMLDivElement,
  ComponentProps["SuggestionMenu"]["EmptyItem"]
>(({ className, children }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-muted-foreground px-3 py-2 text-center text-xs",
      className,
    )}
  >
    {children}
  </div>
));

const SuggestionMenuLoader = forwardRef<
  HTMLDivElement,
  ComponentProps["SuggestionMenu"]["Loader"]
>(({ className }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center justify-center py-3", className)}
  >
    <Loader2 className="text-muted-foreground size-4 animate-spin" />
  </div>
));

/* ---------------- Form & FilePanel ---------------- */

const Form = ({
  children,
  onSubmit,
  submitButton,
}: ComponentProps["Generic"]["Form"]["Root"]) => (
  <form
    className="flex flex-col gap-2"
    onSubmit={(e) => {
      e.preventDefault();
      onSubmit?.();
    }}
  >
    {children}
    {submitButton !== "none" ? submitButton : null}
  </form>
);

const TextInput = forwardRef<
  HTMLInputElement,
  ComponentProps["Generic"]["Form"]["TextInput"]
>((props, ref) => {
  const {
    className,
    name,
    label,
    icon,
    rightSection,
    placeholder,
    disabled,
    value,
    onKeyDown,
    onChange,
    autoComplete,
    "aria-activedescendant": ariaActiveDescendant,
  } = props;
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <ShadCNLabel htmlFor={name} className="text-xs">
          {label}
        </ShadCNLabel>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="text-muted-foreground pointer-events-none absolute left-2.5 flex items-center">
            {icon}
          </span>
        )}
        <ShadCNInput
          ref={ref}
          id={name}
          name={name}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-activedescendant={ariaActiveDescendant}
          onChange={onChange}
          onKeyDown={onKeyDown}
          className={cn(
            "h-8 text-xs",
            icon ? "pl-8" : "",
            rightSection ? "pr-8" : "",
            className,
          )}
        />
        {rightSection && (
          <span className="absolute right-2 flex items-center">
            {rightSection}
          </span>
        )}
      </div>
    </div>
  );
});

const Panel = forwardRef<HTMLDivElement, ComponentProps["FilePanel"]["Root"]>(
  ({ className, tabs, openTab, setOpenTab, defaultOpenTab, loading }, ref) => (
    <Tabs
      ref={ref}
      value={openTab}
      defaultValue={defaultOpenTab}
      onValueChange={setOpenTab}
      className={cn(
        "bg-popover text-popover-foreground w-80 rounded-lg border p-3 shadow-md",
        className,
      )}
    >
      <TabsList className="mb-2 grid w-full grid-cols-2">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.name} value={tab.name} className="text-xs">
            {tab.name}
          </TabsTrigger>
        ))}
      </TabsList>
      {loading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="text-muted-foreground size-4 animate-spin" />
        </div>
      ) : (
        tabs.map((tab) => (
          <TabsContent key={tab.name} value={tab.name} className="mt-0">
            {tab.tabPanel}
          </TabsContent>
        ))
      )}
    </Tabs>
  ),
);

const PanelButton = forwardRef<
  HTMLButtonElement,
  ComponentProps["FilePanel"]["Button"]
>(({ className, type, onClick, children, label }, ref) => (
  <ShadCNButton
    ref={ref}
    type={type}
    size="sm"
    onClick={onClick}
    aria-label={label}
    className={cn("h-8 w-full text-xs", className)}
  >
    {children}
  </ShadCNButton>
));

const PanelFileInput = forwardRef<
  HTMLInputElement,
  ComponentProps["FilePanel"]["FileInput"]
>(({ className, accept, placeholder, onChange }, ref) => (
  <ShadCNInput
    ref={ref}
    type="file"
    accept={accept}
    placeholder={placeholder}
    onChange={(e) => onChange(e.target.files?.[0] ?? null)}
    className={cn("h-8 cursor-pointer text-xs", className)}
  />
));

const PanelTab = forwardRef<
  HTMLDivElement,
  ComponentProps["FilePanel"]["TabPanel"]
>(({ className, children }, ref) => (
  <div ref={ref} className={cn("flex flex-col gap-2", className)}>
    {children}
  </div>
));

const PanelTextInput = forwardRef<
  HTMLInputElement,
  ComponentProps["FilePanel"]["TextInput"]
>(({ className, value, placeholder, onChange, onKeyDown }, ref) => (
  <ShadCNInput
    ref={ref}
    value={value}
    placeholder={placeholder}
    onChange={onChange}
    onKeyDown={onKeyDown}
    className={cn("h-8 text-xs", className)}
  />
));

/* ---------------- Badge, Comments, Versioning, Attribution ---------------- */

const Badge = forwardRef<
  HTMLButtonElement,
  ComponentProps["Generic"]["Badge"]["Root"]
>(({ className, text, icon, isSelected, onClick, onMouseEnter }, ref) => (
  <button
    ref={ref}
    type="button"
    onClick={onClick}
    onMouseEnter={onMouseEnter}
    className={cn(
      "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors",
      isSelected
        ? "bg-primary text-primary-foreground border-primary"
        : "bg-secondary text-secondary-foreground border-border",
      className,
    )}
  >
    {icon}
    <span>{text}</span>
  </button>
));

const BadgeGroup = forwardRef<
  HTMLDivElement,
  ComponentProps["Generic"]["Badge"]["Group"]
>(({ className, children }, ref) => (
  <div ref={ref} className={cn("flex flex-wrap gap-1", className)}>
    {children}
  </div>
));

const CommentCard = forwardRef<
  HTMLDivElement,
  ComponentProps["Comments"]["Card"]
>(({ className, headerText, selected, children, ...rest }, ref) => (
  <div
    ref={ref}
    className={cn(
      "bg-card text-card-foreground rounded-lg border p-3 shadow-sm",
      selected ? "ring-ring ring-2" : "",
      className,
    )}
    {...rest}
  >
    {headerText && (
      <div className="text-muted-foreground mb-2 text-xs font-medium">
        {headerText}
      </div>
    )}
    {children}
  </div>
));

const CommentCardSection = forwardRef<
  HTMLDivElement,
  ComponentProps["Comments"]["CardSection"]
>(({ className, children }, ref) => (
  <div ref={ref} className={cn("flex flex-col gap-2", className)}>
    {children}
  </div>
));

const ExpandSectionsPrompt = forwardRef<
  HTMLButtonElement,
  ComponentProps["Comments"]["ExpandSectionsPrompt"]
>(({ className, children }, ref) => (
  <button
    ref={ref}
    type="button"
    className={cn(
      "text-muted-foreground hover:text-foreground text-left text-xs",
      className,
    )}
  >
    {children}
  </button>
));

const CommentItem = forwardRef<
  HTMLDivElement,
  ComponentProps["Comments"]["Comment"]
>(({ className, authorInfo, timeString, edited, actions, children }, ref) => (
  <div ref={ref} className={cn("relative flex flex-col gap-2", className)}>
    {actions && <div className="absolute right-0 top-0 z-10">{actions}</div>}
    {authorInfo === "loading" ? (
      <div className="flex items-center gap-2">
        <Skeleton className="size-6 rounded-full" />
        <Skeleton className="h-3 w-24" />
      </div>
    ) : (
      <div className="flex items-center gap-2">
        <Avatar className="size-6">
          <AvatarImage src={authorInfo.avatarUrl} alt={authorInfo.username} />
          <AvatarFallback>{authorInfo.username[0]}</AvatarFallback>
        </Avatar>
        <span className="text-xs font-semibold">{authorInfo.username}</span>
        <span className="text-muted-foreground text-[11px]">
          {timeString}
          {edited ? " (edited)" : ""}
        </span>
      </div>
    )}
    {children}
  </div>
));

const CommentEditor = ({
  className,
  editable,
  editor,
  onFocus,
  onBlur,
}: ComponentProps["Comments"]["Editor"]) => (
  <BlockNoteView
    className={className}
    editor={editor}
    editable={editable}
    formattingToolbar={false}
    linkToolbar={false}
    sideMenu={false}
    slashMenu={false}
    filePanel={false}
    tableHandles={false}
    onFocus={onFocus}
    onBlur={onBlur}
  />
);

const VersioningSidebar = forwardRef<
  HTMLDivElement,
  ComponentProps["Versioning"]["Sidebar"]
>(({ className, children, "aria-label": ariaLabel }, ref) => (
  <div
    ref={ref}
    aria-label={ariaLabel}
    className={cn("flex h-full flex-col gap-2 p-3", className)}
  >
    {children}
  </div>
));

const VersioningHeader = forwardRef<
  HTMLDivElement,
  ComponentProps["Versioning"]["Header"]
>(({ className, title, actions, closeAction }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center justify-between gap-2", className)}
  >
    <span className="text-sm font-semibold">{title}</span>
    <div className="flex items-center gap-1">
      {actions}
      {closeAction}
    </div>
  </div>
));

const VersioningName = (props: ComponentProps["Versioning"]["Name"]) => {
  if (props.mode === "display") {
    return <span className="text-sm font-semibold">{props.value}</span>;
  }
  return (
    <input
      ref={props.inputRef}
      value={props.value}
      placeholder={props.placeholder}
      aria-label={props["aria-label"]}
      onChange={props.onChange}
      onClick={props.onClick}
      onKeyDown={props.onKeyDown}
      onBlur={props.onBlur}
      className="bg-transparent text-sm font-semibold outline-none"
    />
  );
};

const VersioningSnapshot = forwardRef<
  HTMLDivElement,
  ComponentProps["Versioning"]["Snapshot"]
>(({ className, name, date, onClick, state, actions }, ref) => (
  <div
    ref={ref}
    role="listitem"
    onClick={onClick}
    className={cn(
      "flex cursor-pointer items-center justify-between rounded-md border p-2 text-xs",
      state === "selected" ? "bg-primary text-primary-foreground" : "bg-card",
      className,
    )}
  >
    <div>
      <div>{name}</div>
      {date && <div className="opacity-70">{date}</div>}
    </div>
    {actions}
  </div>
));

const AttributionTooltip = forwardRef<
  HTMLDivElement,
  ComponentProps["AttributionTooltip"]["Root"]
>(({ className, markClassName, backgroundColor, children }, ref) => (
  <div
    ref={ref}
    style={markClassName ? undefined : { backgroundColor }}
    className={cn(
      "rounded-md border px-2 py-1 text-xs shadow-sm",
      markClassName,
      className,
    )}
  >
    {children}
  </div>
));

export const blocknoteShadcnComponents: Components = {
  FormattingToolbar: {
    Root: Toolbar,
    Button: ToolbarButton,
    Select: ToolbarSelect,
  },
  FilePanel: {
    Root: Panel,
    Button: PanelButton,
    FileInput: PanelFileInput,
    TabPanel: PanelTab,
    TextInput: PanelTextInput,
  },
  LinkToolbar: {
    Root: Toolbar,
    Button: ToolbarButton,
    Select: ToolbarSelect,
  },
  SideMenu: {
    Root: SideMenu,
    Button: SideMenuButton,
  },
  SuggestionMenu: {
    Root: SuggestionMenu,
    Item: SuggestionMenuItem,
    EmptyItem: SuggestionMenuEmptyItem,
    Label: SuggestionMenuLabel,
    Loader: SuggestionMenuLoader,
  },
  TableHandle: {
    Root: TableHandle,
    ExtendButton: ExtendButton,
  },
  Comments: {
    Comment: CommentItem,
    Editor: CommentEditor,
    Card: CommentCard,
    CardSection: CommentCardSection,
    ExpandSectionsPrompt: ExpandSectionsPrompt,
  },
  Versioning: {
    Sidebar: VersioningSidebar,
    Header: VersioningHeader,
    Name: VersioningName,
    Snapshot: VersioningSnapshot,
    Loader: SuggestionMenuLoader,
  },
  AttributionTooltip: {
    Root: AttributionTooltip,
  },
  Generic: {
    Badge: {
      Root: Badge,
      Group: BadgeGroup,
    },
    Toolbar: {
      Root: Toolbar,
      Button: ToolbarButton,
      Select: ToolbarSelect,
    },
    Form: {
      Root: Form,
      TextInput: TextInput,
    },
    Menu: {
      Root: Menu,
      Trigger: MenuTrigger,
      Dropdown: MenuDropdown,
      Divider: MenuDivider,
      Label: MenuLabel,
      Item: MenuItem,
      Button: MenuButton,
    },
    Popover: {
      Root: Popover,
      Trigger: PopoverTrigger,
      Content: PopoverContent,
    },
  },
};

export function BlockNoteView<
  BSchema extends BlockSchema,
  ISchema extends InlineContentSchema,
  SSchema extends StyleSchema,
>(props: React.ComponentProps<typeof BlockNoteViewRaw<BSchema, ISchema, SSchema>>) {
  const { className, ...rest } = props;
  return (
    <ComponentsContext.Provider value={blocknoteShadcnComponents}>
      <BlockNoteViewRaw
        className={mergeCSSClasses("bn-shadcn", className || "")}
        {...rest}
      />
    </ComponentsContext.Provider>
  );
}
