import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export type PopoverCloseBehavior =
  | "auto"
  | "click-outside"
  | "esc"
  | "manual"
  | "none";

interface PopoverContextValue {
  closeBehavior: PopoverCloseBehavior;
}

const PopoverContext = React.createContext<PopoverContextValue>({
  closeBehavior: "auto",
});

export interface PopoverProps
  extends React.ComponentProps<typeof PopoverPrimitive.Root> {
  closeBehavior?: PopoverCloseBehavior;
}

function Popover({
  closeBehavior = "auto",
  modal = false,
  ...props
}: PopoverProps) {
  return (
    <PopoverContext.Provider value={{ closeBehavior }}>
      <PopoverPrimitive.Root
        data-uipkge=""
        data-slot="popover"
        modal={modal}
        {...props}
      />
    </PopoverContext.Provider>
  );
}

const PopoverTrigger = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>
>((props, ref) => (
  <PopoverPrimitive.Trigger
    ref={ref}
    data-uipkge=""
    data-slot="popover-trigger"
    {...props}
  />
));
PopoverTrigger.displayName = "PopoverTrigger";

const PopoverAnchor = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Anchor>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Anchor>
>((props, ref) => (
  <PopoverPrimitive.Anchor
    ref={ref}
    data-uipkge=""
    data-slot="popover-anchor"
    {...props}
  />
));
PopoverAnchor.displayName = "PopoverAnchor";

export interface PopoverContentProps
  extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> {
  portalContainer?: HTMLElement | null;
}

const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(
  (
    {
      className,
      align = "center",
      sideOffset = 4,
      portalContainer,
      onPointerDownOutside,
      onEscapeKeyDown,
      ...props
    },
    ref,
  ) => {
    const { closeBehavior } = React.useContext(PopoverContext);

    function handlePointerDownOutside(
      e: Parameters<
        NonNullable<
          React.ComponentPropsWithoutRef<
            typeof PopoverPrimitive.Content
          >["onPointerDownOutside"]
        >
      >[0],
    ) {
      if (
        closeBehavior === "esc" ||
        closeBehavior === "manual" ||
        closeBehavior === "none"
      ) {
        e.preventDefault();
      }
      onPointerDownOutside?.(e);
    }

    function handleEscapeKeyDown(e: KeyboardEvent) {
      if (
        closeBehavior === "click-outside" ||
        closeBehavior === "manual" ||
        closeBehavior === "none"
      ) {
        e.preventDefault();
      }
      onEscapeKeyDown?.(e);
    }

    return (
      <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
        <PopoverPrimitive.Content
          ref={ref}
          data-uipkge=""
          data-slot="popover-content"
          align={align}
          sideOffset={sideOffset}
          onPointerDownOutside={handlePointerDownOutside}
          onEscapeKeyDown={handleEscapeKeyDown}
          className={cn(
            "bg-popover text-popover-foreground motion-safe:data-[state=open]:animate-in motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:zoom-out-95 motion-safe:data-[state=open]:zoom-in-95 motion-safe:data-[side=bottom]:slide-in-from-top-2 motion-safe:data-[side=left]:slide-in-from-right-2 motion-safe:data-[side=right]:slide-in-from-left-2 motion-safe:data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden motion-safe:data-[state=closed]:duration-150 motion-safe:data-[state=open]:duration-200",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Portal>
    );
  },
);
PopoverContent.displayName = "PopoverContent";

export { Popover, PopoverTrigger, PopoverAnchor, PopoverContent };
