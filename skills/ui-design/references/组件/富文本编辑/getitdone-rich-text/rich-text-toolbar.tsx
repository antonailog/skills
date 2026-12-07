import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  Code,
  Heading1,
  Heading2,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";
import { Kbd } from "@/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

export type RichTextAction =
  | "bold"
  | "italic"
  | "underline"
  | "strikethrough"
  | "code"
  | "heading1"
  | "heading2"
  | "quote"
  | "link"
  | "image"
  | "bulletList"
  | "orderedList"
  | "undo"
  | "redo"
  | "alignLeft"
  | "alignCenter"
  | "alignRight"
  | "alignJustify"
  | "textColor"
  | "highlight";

export const RICH_TEXT_ACTION_LABELS: Record<RichTextAction, string> = {
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strikethrough: "Strikethrough",
  code: "Inline code",
  heading1: "Heading 1",
  heading2: "Heading 2",
  quote: "Quote",
  link: "Link",
  image: "Image",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  undo: "Undo",
  redo: "Redo",
  alignLeft: "Align left",
  alignCenter: "Align center",
  alignRight: "Align right",
  alignJustify: "Justify",
  textColor: "Text color",
  highlight: "Highlight",
};

const actionMeta: Record<
  RichTextAction,
  { icon: LucideIcon; shortcut?: string }
> = {
  bold: { icon: Bold, shortcut: "Ctrl B" },
  italic: { icon: Italic, shortcut: "Ctrl I" },
  underline: { icon: Underline, shortcut: "Ctrl U" },
  strikethrough: { icon: Strikethrough },
  code: { icon: Code, shortcut: "Ctrl E" },
  heading1: { icon: Heading1 },
  heading2: { icon: Heading2 },
  quote: { icon: Quote },
  link: { icon: Link2, shortcut: "Ctrl K" },
  image: { icon: ImageIcon },
  bulletList: { icon: List },
  orderedList: { icon: ListOrdered },
  undo: { icon: Undo2, shortcut: "Ctrl Z" },
  redo: { icon: Redo2, shortcut: "Ctrl Y" },
  alignLeft: { icon: AlignLeft },
  alignCenter: { icon: AlignCenter },
  alignRight: { icon: AlignRight },
  alignJustify: { icon: AlignJustify },
  textColor: { icon: Baseline },
  highlight: { icon: Highlighter },
};

const fullActions: RichTextAction[] = [
  "bold",
  "italic",
  "underline",
  "code",
  "heading1",
  "heading2",
  "quote",
  "link",
  "image",
  "bulletList",
  "orderedList",
];
const messageActions: RichTextAction[] = [
  "bold",
  "italic",
  "heading1",
  "heading2",
  "quote",
];

export type RichTextToolbarType = "default" | "cv-editor" | "message";

export interface RichTextToolbarButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: string;
  icon: React.ReactNode;
  pressed?: boolean;
  shortcut?: string;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background";

const RichTextToolbarButton = React.forwardRef<
  HTMLButtonElement,
  RichTextToolbarButtonProps
>(
  (
    { className, label, icon, pressed, shortcut, type = "button", ...props },
    ref,
  ) => {
    const button = (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        aria-pressed={pressed}
        aria-keyshortcuts={shortcut?.replace(/ /g, "+")}
        data-toolbar-item=""
        tabIndex={-1}
        onMouseDown={(e) => e.preventDefault()}
        className={cn(
          "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 motion-reduce:transition-none",
          "hover:bg-muted hover:text-foreground",
          "aria-[pressed=true]:bg-primary/12 aria-[pressed=true]:text-primary",
          "disabled:pointer-events-none disabled:opacity-50",
          focusRing,
          className,
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className="inline-flex size-4 items-center justify-center [&>svg]:size-4"
        >
          {icon}
        </span>
      </button>
    );
    if (props.disabled) return button;
    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="top" className="flex items-center gap-2">
          <span>{label}</span>
          {shortcut ? <Kbd className="text-[10px]">{shortcut}</Kbd> : null}
        </TooltipContent>
      </Tooltip>
    );
  },
);
RichTextToolbarButton.displayName = "RichTextToolbarButton";

const RichTextToolbarSeparator = () => (
  <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />
);

export interface RichTextToolbarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  type?: RichTextToolbarType;
  actions?: RichTextAction[];
  groups?: RichTextAction[][];
  pressed?: Partial<Record<RichTextAction, boolean>>;
  onAction?: (action: RichTextAction) => void;
  leading?: React.ReactNode;
  disabled?: boolean;
  error?: React.ReactNode;
}

const RichTextToolbar = React.forwardRef<HTMLDivElement, RichTextToolbarProps>(
  (
    {
      className,
      type = "default",
      actions,
      groups,
      pressed,
      onAction,
      leading,
      disabled = false,
      error,
      children,
      onKeyDown,
      onFocus,
      ...props
    },
    ref,
  ) => {
    const innerRef = React.useRef<HTMLDivElement | null>(null);
    const errorId = React.useId();
    const list = groups
      ? groups.flat()
      : (actions ?? (type === "message" ? messageActions : fullActions));
    const renderGroup = (group: RichTextAction[]) =>
      group.map((action) => {
        const meta = actionMeta[action];
        const Icon = meta.icon;
        return (
          <RichTextToolbarButton
            key={action}
            label={RICH_TEXT_ACTION_LABELS[action]}
            shortcut={meta.shortcut}
            icon={<Icon aria-hidden />}
            pressed={pressed?.[action] ?? false}
            disabled={disabled}
            onClick={() => onAction?.(action)}
          />
        );
      });
    const hasError = error != null && error !== false && error !== "";

    const items = () =>
      Array.from(
        innerRef.current?.querySelectorAll<HTMLElement>("[data-toolbar-item]") ??
          [],
      ).filter((element) => !(element as HTMLButtonElement).disabled);

    // Roving tabindex: exactly one enabled item is a tab stop (the last focused one, else the first).
    React.useEffect(() => {
      const all = Array.from(
        innerRef.current?.querySelectorAll<HTMLElement>("[data-toolbar-item]") ??
          [],
      );
      const enabled = items();
      const active =
        enabled.find((element) => element.tabIndex === 0) ?? enabled[0];
      all.forEach((element) => {
        element.tabIndex = element === active ? 0 : -1;
      });
    });

    const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
      onFocus?.(event);
      const target = (event.target as HTMLElement).closest<HTMLElement>(
        "[data-toolbar-item]",
      );
      if (!target) return;
      items().forEach((element) => {
        element.tabIndex = element === target ? 0 : -1;
      });
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const enabled = items();
      const current = enabled.indexOf(document.activeElement as HTMLElement);
      if (current === -1) return;
      let next = -1;
      if (event.key === "ArrowRight") next = (current + 1) % enabled.length;
      else if (event.key === "ArrowLeft")
        next = (current - 1 + enabled.length) % enabled.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = enabled.length - 1;
      if (next === -1) return;
      event.preventDefault();
      enabled[next].focus();
    };

    return (
      <div
        ref={(node) => {
          innerRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="toolbar"
        aria-label="Text formatting"
        aria-orientation="horizontal"
        aria-disabled={disabled || undefined}
        aria-describedby={hasError ? errorId : undefined}
        data-invalid={hasError || undefined}
        data-type={type}
        className={cn(
          "flex flex-wrap items-center gap-2 border-b border-transparent pb-1",
          "data-[invalid=true]:border-destructive/60",
          className,
        )}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {leading}
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          {groups
            ? groups.map((group, index) => (
                <React.Fragment key={index}>
                  {index > 0 ? <RichTextToolbarSeparator /> : null}
                  {renderGroup(group)}
                </React.Fragment>
              ))
            : renderGroup(list)}
          {children}
        </div>
        {hasError ? (
          <span id={errorId} role="alert" className="ml-auto text-xs text-destructive">
            {error}
          </span>
        ) : null}
      </div>
    );
  },
);
RichTextToolbar.displayName = "RichTextToolbar";

export { RichTextToolbar, RichTextToolbarButton, RichTextToolbarSeparator };
