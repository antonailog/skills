"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { ConfirmButton, type ConfirmButtonProps } from "./confirm-button";
import {
  isPromise,
  type ConfirmationOptions,
  type GestureOptions,
} from "./confirmation";

type PositionerSide = React.ComponentProps<
  typeof BasePopover.Positioner
>["side"];
type PositionerAlign = React.ComponentProps<
  typeof BasePopover.Positioner
>["align"];

interface ConfirmPopoverProps
  extends Pick<ConfirmationOptions, "onConfirm" | "onCancel" | "onConfirmError">,
    Omit<GestureOptions, "disabled"> {
  children: React.ReactElement;
  description: React.ReactNode;
  title?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  errorLabel?: React.ReactNode;
  waitLabel?: ConfirmButtonProps["waitLabel"];
  cancelLabel?: React.ReactNode;
  pendingIndicator?: ConfirmButtonProps["pendingIndicator"];
  pendingLabel?: ConfirmButtonProps["pendingLabel"];
  initialFocus?: "confirm" | "cancel" | "none";
  variant?: ConfirmButtonProps["variant"];
  side?: PositionerSide;
  align?: PositionerAlign;
  container?: HTMLElement | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  announcements?: {
    hold?: string;
    armed?: string;
    fallback?: string;
    slide?: string;
    wait?: string;
    error?: string;
  };
}

function ConfirmPopover(props: ConfirmPopoverProps) {
  const {
    children,
    description,
    title,
    confirmLabel = "Confirm",
    errorLabel,
    cancelLabel = "Cancel",
    pendingIndicator = "ring",
    pendingLabel,
    initialFocus = "confirm",
    variant = "default",
    side = "bottom",
    align = "center",
    container,
    open: openProp,
    onOpenChange,
    onConfirm,
    onCancel,
    onConfirmError,
    announcements,
    ...gestureOptions
  } = props;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const popupRef = React.useRef<HTMLDivElement>(null);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const confirmRef = React.useRef<HTMLButtonElement>(null);
  const open = openProp ?? uncontrolledOpen;

  function setOpen(next: boolean) {
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function handleOpenChange(next: boolean) {
    if (next) return setOpen(true);
    if (pending || !open) return;
    onCancel?.();
    setOpen(false);
  }

  function run() {
    if (!open) return;
    const result = onConfirm();
    if (!isPromise(result)) {
      setOpen(false);
      return result;
    }
    setPending(true);
    result.then(
      () => {
        setPending(false);
        setOpen(false);
      },
      () => setPending(false),
    );
    return result;
  }

  return (
    <BasePopover.Root open={open} onOpenChange={handleOpenChange}>
      <BasePopover.Trigger render={children} />
      <BasePopover.Portal container={container ?? undefined}>
        <BasePopover.Positioner
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          collisionBoundary={container ?? undefined}
          className="z-50"
        >
          <BasePopover.Popup
            ref={popupRef}
            initialFocus={
              initialFocus === "none"
                ? popupRef
                : initialFocus === "cancel"
                  ? cancelRef
                  : confirmRef
            }
            className={cn(
              "flex w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-3.5 rounded-lg border bg-popover p-4 text-sm text-popover-foreground shadow-md outline-none transition-[transform,opacity] duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
            )}
          >
            <div className="flex flex-col gap-1 text-sm">
              {title ? (
                <>
                  <BasePopover.Title className="font-medium text-foreground">
                    {title}
                  </BasePopover.Title>
                  <BasePopover.Description className="text-muted-foreground">
                    {description}
                  </BasePopover.Description>
                </>
              ) : (
                <BasePopover.Title
                  render={<p />}
                  className="font-normal text-foreground"
                >
                  {description}
                </BasePopover.Title>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                ref={cancelRef}
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => handleOpenChange(false)}
              >
                {cancelLabel}
              </Button>
              <ConfirmButton
                {...gestureOptions}
                ref={confirmRef}
                type="button"
                size="sm"
                variant={variant}
                pendingIndicator={pendingIndicator}
                pendingLabel={pendingLabel}
                announcements={announcements}
                errorLabel={errorLabel}
                onConfirm={run}
                onConfirmError={onConfirmError}
              >
                {confirmLabel}
              </ConfirmButton>
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

export { ConfirmPopover, type ConfirmPopoverProps };
