"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { popIn, useMergedRef } from "./motion";
import { cn } from "@/lib/utils";

function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger(props: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

/** 移植：去掉了 marks（对位线）选项；加 container，把弹层 portal 进 Demo 根，主题令牌才生效 */
function PopoverContent({ className, align = "center", sideOffset = 6, container, ref, ...props }: React.ComponentProps<typeof PopoverPrimitive.Content> & { container?: HTMLElement | null }) {
  const mergedRef = useMergedRef(popIn, ref);
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        ref={mergedRef}
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-xl bg-popover ring-1 ring-foreground/10 p-4 text-popover-foreground shadow-[0_1px_2px_var(--cl-shade),0_16px_40px_-12px_var(--cl-shade),0_32px_64px_-24px_var(--cl-shade)] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
