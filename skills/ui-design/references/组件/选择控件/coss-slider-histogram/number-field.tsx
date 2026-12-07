"use client";

import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import type React from "react";
import { cn } from "@/lib/utils";

export function NumberField({
  className,
  ...props
}: NumberFieldPrimitive.Root.Props): React.ReactElement {
  return (
    <NumberFieldPrimitive.Root
      className={cn("flex min-w-0 flex-1 items-center", className)}
      data-slot="number-field"
      {...props}
    />
  );
}

export function NumberFieldInput({
  className,
  ...props
}: NumberFieldPrimitive.Input.Props): React.ReactElement {
  return (
    <NumberFieldPrimitive.Input
      data-slot="input-group-control"
      className={cn(
        "h-full w-full min-w-0 flex-1 bg-transparent px-2 py-1.5 text-sm tabular-nums text-foreground outline-none placeholder:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
