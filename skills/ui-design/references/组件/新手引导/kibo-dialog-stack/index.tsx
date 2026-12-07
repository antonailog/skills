// 来源: https://www.kibo-ui.com/components/dialog-stack | 许可证: MIT (shadcnblocks/kibo)
// 移植说明: 移除 @radix-ui/react-use-controllable-state 与全局 body Portal/fixed 遮罩，改为框内 absolute 定位以严丝合缝限制在演示框内；支持 clickable 点击后层卡片回退、Next/Previous 层叠纵深推进及关闭重开演示。

import type {
  ButtonHTMLAttributes,
  Dispatch,
  HTMLAttributes,
  MouseEvent,
  MouseEventHandler,
  ReactElement,
  SetStateAction,
} from "react";
import {
  Children,
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { Check, Layers, RotateCcw, Sparkles, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import { VariantTabs } from "@/lib/variant-tabs";
import { Button } from "@/ui/button";

// ============================================================================
// Controllable state helper
// ============================================================================

function useControllableState<T>({
  prop,
  defaultProp,
  onChange,
}: {
  prop?: T;
  defaultProp: T;
  onChange?: (state: T) => void;
}): [T, (next: T | ((prev: T) => T)) => void] {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultProp);
  const isControlled = prop !== undefined;
  const value = isControlled ? prop : uncontrolled;
  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(valueRef.current)
          : next;
      if (!isControlled) {
        setUncontrolled(resolved);
      }
      if (resolved !== valueRef.current) {
        onChangeRef.current?.(resolved);
      }
    },
    [isControlled],
  );

  return [value, setValue];
}

// ============================================================================
// DialogStack Primitives (from Kibo UI, contained inside frame)
// ============================================================================

type DialogStackContextType = {
  activeIndex: number;
  setActiveIndex: Dispatch<SetStateAction<number>>;
  totalDialogs: number;
  setTotalDialogs: Dispatch<SetStateAction<number>>;
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  clickable: boolean;
};

const DialogStackContext = createContext<DialogStackContextType>({
  activeIndex: 0,
  setActiveIndex: () => {},
  totalDialogs: 0,
  setTotalDialogs: () => {},
  isOpen: false,
  setIsOpen: () => {},
  clickable: false,
});

type DialogStackChildProps = {
  index?: number;
};

export type DialogStackProps = HTMLAttributes<HTMLDivElement> & {
  open?: boolean;
  clickable?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
};

export const DialogStack = ({
  children,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  clickable = false,
  activeIndex: controlledIndex,
  defaultActiveIndex = 0,
  onActiveIndexChange,
  ...props
}: DialogStackProps) => {
  const [activeIndex, setActiveIndex] = useControllableState({
    defaultProp: defaultActiveIndex,
    prop: controlledIndex,
    onChange: onActiveIndexChange,
  });

  const [isOpen, setIsOpen] = useControllableState({
    defaultProp: defaultOpen,
    prop: open,
    onChange: onOpenChange,
  });

  return (
    <DialogStackContext.Provider
      value={{
        activeIndex,
        setActiveIndex,
        totalDialogs: 0,
        setTotalDialogs: () => {},
        isOpen: isOpen ?? false,
        setIsOpen: (value) => {
          const next =
            typeof value === "function" ? value(isOpen ?? false) : value;
          setIsOpen(Boolean(next));
        },
        clickable,
      }}
    >
      <div className={className} {...props}>
        {children}
      </div>
    </DialogStackContext.Provider>
  );
};

export type DialogStackTriggerProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
  };

export const DialogStackTrigger = ({
  children,
  className,
  onClick,
  asChild,
  ...props
}: DialogStackTriggerProps) => {
  const context = useContext(DialogStackContext);

  const handleClick: MouseEventHandler<HTMLButtonElement> = (e) => {
    context.setIsOpen(true);
    onClick?.(e);
  };

  if (asChild && children) {
    const child = children as ReactElement<{
      onClick?: MouseEventHandler<HTMLButtonElement>;
      className?: string;
    }>;
    return cloneElement(child, {
      onClick: (e: MouseEvent<HTMLButtonElement>) => {
        handleClick(e);
        child.props.onClick?.(e);
      },
      className: cn(className, child.props.className),
      ...props,
    });
  }

  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-md font-medium text-sm",
        "ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        "bg-primary text-primary-foreground hover:bg-primary/90",
        "h-10 px-4 py-2",
        className,
      )}
      onClick={handleClick}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
};

export type DialogStackOverlayProps = HTMLAttributes<HTMLDivElement>;

export const DialogStackOverlay = ({
  className,
  ...props
}: DialogStackOverlayProps) => {
  const context = useContext(DialogStackContext);

  const handleClick = useCallback(() => {
    context.setIsOpen(false);
  }, [context]);

  if (!context.isOpen) {
    return null;
  }

  return (
    <div
      className={cn(
        "absolute inset-0 z-30 bg-black/75 backdrop-blur-[1px] transition-opacity",
        className,
      )}
      onClick={handleClick}
      {...props}
    />
  );
};

export type DialogStackBodyProps = HTMLAttributes<HTMLDivElement> & {
  children:
    | ReactElement<DialogStackChildProps>[]
    | ReactElement<DialogStackChildProps>;
};

export const DialogStackBody = ({
  children,
  className,
  ...props
}: DialogStackBodyProps) => {
  const context = useContext(DialogStackContext);
  const totalDialogs = Children.count(children);
  const [, setTotalDialogs] = useState(totalDialogs);

  if (!context.isOpen) {
    return null;
  }

  return (
    <DialogStackContext.Provider
      value={{
        ...context,
        totalDialogs,
        setTotalDialogs,
      }}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-40 mx-auto flex w-full max-w-md flex-col items-center justify-center px-4",
          className,
        )}
        {...props}
      >
        <div className="pointer-events-auto relative flex w-full flex-col items-center justify-center">
          {Children.map(children, (child, index) => {
            const childElement = child as ReactElement<{
              index?: number;
              className?: string;
            }>;

            return cloneElement(childElement, {
              ...childElement.props,
              index,
            });
          })}
        </div>
      </div>
    </DialogStackContext.Provider>
  );
};

export type DialogStackContentProps = HTMLAttributes<HTMLDivElement> & {
  index?: number;
  offset?: number;
};

export const DialogStackContent = ({
  children,
  className,
  index = 0,
  offset = 10,
  ...props
}: DialogStackContentProps) => {
  const context = useContext(DialogStackContext);

  if (!context.isOpen) {
    return null;
  }

  const handleClick = () => {
    if (context.clickable && context.activeIndex > index) {
      context.setActiveIndex(index ?? 0);
    }
  };

  const distanceFromActive = index - context.activeIndex;
  const translateY =
    distanceFromActive < 0
      ? `-${Math.abs(distanceFromActive) * offset}px`
      : `${Math.abs(distanceFromActive) * offset}px`;

  return (
    <div
      className={cn(
        "h-auto w-full rounded-lg border bg-background p-6 shadow-lg transition-all duration-300",
        className,
      )}
      onClick={handleClick}
      style={{
        top: 0,
        transform: `translateY(${translateY})`,
        width: `calc(100% - ${Math.abs(distanceFromActive) * 14}px)`,
        zIndex: 50 - Math.abs(context.activeIndex - (index ?? 0)),
        position: distanceFromActive ? "absolute" : "relative",
        opacity: distanceFromActive > 0 ? 0 : 1,
        pointerEvents: distanceFromActive > 0 ? "none" : "auto",
        cursor:
          context.clickable && context.activeIndex > index
            ? "pointer"
            : "default",
      }}
      {...props}
    >
      <div
        className={cn(
          "h-full w-full transition-all duration-300",
          context.activeIndex !== index &&
            "pointer-events-none select-none opacity-0",
        )}
      >
        {children}
      </div>
    </div>
  );
};

export const DialogStackTitle = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <h2
    className={cn(
      "font-semibold text-lg leading-none tracking-tight text-foreground",
      className,
    )}
    {...props}
  >
    {children}
  </h2>
);

export const DialogStackDescription = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("text-muted-foreground text-sm", className)} {...props}>
    {children}
  </p>
);

export const DialogStackHeader = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className,
    )}
    {...props}
  />
);

export const DialogStackFooter = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex items-center justify-end space-x-2 pt-4", className)}
    {...props}
  >
    {children}
  </div>
);

export type DialogStackNextProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
};

export const DialogStackNext = ({
  children,
  className,
  asChild,
  ...props
}: DialogStackNextProps) => {
  const context = useContext(DialogStackContext);

  const handleNext = () => {
    if (context.activeIndex < context.totalDialogs - 1) {
      context.setActiveIndex(context.activeIndex + 1);
    }
  };

  if (asChild && children) {
    const child = children as ReactElement<{
      onClick?: MouseEventHandler<HTMLButtonElement>;
      className?: string;
    }>;

    return cloneElement(child, {
      onClick: (e: MouseEvent<HTMLButtonElement>) => {
        handleNext();
        child.props.onClick?.(e);
      },
      className: cn(className, child.props.className),
      ...props,
    });
  }

  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-md font-medium text-sm ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      disabled={context.activeIndex >= context.totalDialogs - 1}
      onClick={handleNext}
      type="button"
      {...props}
    >
      {children || "Next"}
    </button>
  );
};

export type DialogStackPreviousProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
  };

export const DialogStackPrevious = ({
  children,
  className,
  asChild,
  ...props
}: DialogStackPreviousProps) => {
  const context = useContext(DialogStackContext);

  const handlePrevious = () => {
    if (context.activeIndex > 0) {
      context.setActiveIndex(context.activeIndex - 1);
    }
  };

  if (asChild && children) {
    const child = children as ReactElement<{
      onClick?: MouseEventHandler<HTMLButtonElement>;
      className?: string;
    }>;

    return cloneElement(child, {
      onClick: (e: MouseEvent<HTMLButtonElement>) => {
        handlePrevious();
        child.props.onClick?.(e);
      },
      className: cn(className, child.props.className),
      ...props,
    });
  }

  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-md font-medium text-sm ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      disabled={context.activeIndex <= 0}
      onClick={handlePrevious}
      type="button"
      {...props}
    >
      {children || "Previous"}
    </button>
  );
};

// ============================================================================
// Demo Component
// ============================================================================

const STACK_MODES = [
  { key: "clickable", label: "点后层可回退" },
  { key: "strict", label: "仅按钮步进" },
] as const;

const WORKSPACE_TEMPLATES = ["Product Design", "Engineering", "Research"];

export default function KiboDialogStackDemo() {
  const [mode, setMode] = useState<"clickable" | "strict">("clickable");
  const [open, setOpen] = useState(true);
  const [activeIndex, setActiveIndex] = useState(1);
  const [workspaceName, setWorkspaceName] = useState("Acme Studio");
  const [template, setTemplate] = useState("Product Design");
  const [invitees, setInvitees] = useState<string[]>([
    "alex@acme.dev",
    "maya@acme.dev",
  ]);

  const restart = () => {
    setActiveIndex(0);
    setOpen(true);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full max-w-xl flex-wrap items-center justify-between gap-2">
        <VariantTabs
          ariaLabel="层叠交互模式"
          items={STACK_MODES}
          onChange={setMode}
          value={mode}
        />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">Step {activeIndex + 1} / 4</span>
          <Button
            className="h-8 gap-1.5 text-xs"
            onClick={restart}
            size="sm"
            type="button"
            variant="outline"
          >
            <RotateCcw className="size-3.5" />
            从第 1 步重放
          </Button>
        </div>
      </div>

      <DialogStack
        activeIndex={activeIndex}
        className="relative flex h-[430px] w-full max-w-xl items-center justify-center overflow-hidden rounded-2xl border bg-background"
        clickable={mode === "clickable"}
        onActiveIndexChange={setActiveIndex}
        onOpenChange={setOpen}
        open={open}
      >
        {/* Simulated app canvas behind the dialog stack */}
        <div className="flex flex-col items-center gap-3 p-6 text-center">
          <div className="flex size-11 items-center justify-center rounded-xl border bg-muted/60 text-foreground">
            <Layers className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {workspaceName} · {template}
            </p>
            <p className="text-xs text-muted-foreground">
              点击下方按钮打开多步层叠欢迎弹窗
            </p>
          </div>
          <DialogStackTrigger asChild>
            <Button size="sm" type="button" variant="outline">
              Open Dialog Stack
            </Button>
          </DialogStackTrigger>
        </div>

        <DialogStackOverlay />

        <DialogStackBody>
          {/* Step 1 */}
          <DialogStackContent offset={12}>
            <DialogStackHeader>
              <DialogStackTitle>Welcome to {workspaceName}</DialogStackTitle>
              <DialogStackDescription>
                Let&apos;s set up your workspace in a few quick steps.
              </DialogStackDescription>
            </DialogStackHeader>
            <div className="mt-4 space-y-2">
              <label
                className="block text-xs font-medium text-muted-foreground"
                htmlFor="kibo-ws-name"
              >
                Workspace name
              </label>
              <input
                id="kibo-ws-name"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                onChange={(e) => setWorkspaceName(e.target.value)}
                value={workspaceName}
              />
            </div>
            <DialogStackFooter>
              <DialogStackNext asChild>
                <Button size="sm" type="button">
                  Next
                </Button>
              </DialogStackNext>
            </DialogStackFooter>
          </DialogStackContent>

          {/* Step 2 */}
          <DialogStackContent offset={12}>
            <DialogStackHeader>
              <DialogStackTitle>Choose your starter template</DialogStackTitle>
              <DialogStackDescription>
                Notice how the previous dialog card stacks behind with depth.
              </DialogStackDescription>
            </DialogStackHeader>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {WORKSPACE_TEMPLATES.map((item) => {
                const active = template === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTemplate(item)}
                    className={cn(
                      "cursor-pointer rounded-lg border px-2.5 py-2.5 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <DialogStackFooter className="justify-between">
              <DialogStackPrevious asChild>
                <Button size="sm" type="button" variant="outline">
                  Previous
                </Button>
              </DialogStackPrevious>
              <DialogStackNext asChild>
                <Button size="sm" type="button">
                  Next
                </Button>
              </DialogStackNext>
            </DialogStackFooter>
          </DialogStackContent>

          {/* Step 3 */}
          <DialogStackContent offset={12}>
            <DialogStackHeader>
              <DialogStackTitle className="flex items-center gap-2">
                <Users className="size-4" />
                Invite collaborators
              </DialogStackTitle>
              <DialogStackDescription>
                {mode === "clickable"
                  ? "Tip: click any stacked card peeking above to jump back."
                  : "Use Previous or Next to navigate the card stack."}
              </DialogStackDescription>
            </DialogStackHeader>
            <div className="mt-4 space-y-2">
              {invitees.map((email) => (
                <div
                  key={email}
                  className="flex items-center justify-between rounded-md border bg-muted/40 px-3 py-1.5 text-xs"
                >
                  <span className="text-foreground">{email}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setInvitees((prev) => prev.filter((e) => e !== email))
                    }
                    className="cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {invitees.length < 3 && (
                <button
                  type="button"
                  onClick={() =>
                    setInvitees((prev) => [
                      ...prev,
                      `teammate${prev.length + 1}@acme.dev`,
                    ])
                  }
                  className="w-full cursor-pointer rounded-md border border-dashed py-1.5 text-xs text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                >
                  + Add teammate
                </button>
              )}
            </div>
            <DialogStackFooter className="justify-between">
              <DialogStackPrevious asChild>
                <Button size="sm" type="button" variant="outline">
                  Previous
                </Button>
              </DialogStackPrevious>
              <DialogStackNext asChild>
                <Button size="sm" type="button">
                  Next
                </Button>
              </DialogStackNext>
            </DialogStackFooter>
          </DialogStackContent>

          {/* Step 4 */}
          <DialogStackContent offset={12}>
            <DialogStackHeader>
              <DialogStackTitle className="flex items-center gap-2">
                <Sparkles className="size-4" />
                You&apos;re all set!
              </DialogStackTitle>
              <DialogStackDescription>
                {workspaceName} ({template}) is configured with{" "}
                {invitees.length} collaborator
                {invitees.length === 1 ? "" : "s"}.
              </DialogStackDescription>
            </DialogStackHeader>
            <div className="mt-4 flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2.5 text-xs text-foreground">
              <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
              <span>All 4 cards stacked smoothly with depth scaling</span>
            </div>
            <DialogStackFooter className="justify-between">
              <DialogStackPrevious asChild>
                <Button size="sm" type="button" variant="outline">
                  Previous
                </Button>
              </DialogStackPrevious>
              <Button
                onClick={() => setOpen(false)}
                size="sm"
                type="button"
              >
                Finish
              </Button>
            </DialogStackFooter>
          </DialogStackContent>
        </DialogStackBody>
      </DialogStack>
    </div>
  );
}
