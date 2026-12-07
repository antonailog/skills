import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"

type AlertDialogContextValue = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const AlertDialogContext = React.createContext<AlertDialogContextValue | null>(
  null
)

function AlertDialog({
  open = false,
  onOpenChange,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) {
  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      onOpenChange?.(next)
    },
    [onOpenChange]
  )

  return (
    <AlertDialogContext.Provider
      value={{ open, onOpenChange: handleOpenChange }}
    >
      {children}
    </AlertDialogContext.Provider>
  )
}

function AlertDialogTrigger({
  render,
}: {
  render: React.ReactElement
}) {
  const ctx = React.useContext(AlertDialogContext)
  const props = render.props as { onClick?: React.MouseEventHandler }
  return React.cloneElement(render as React.ReactElement<{ onClick?: React.MouseEventHandler }>, {
    onClick: (event: React.MouseEvent) => {
      props.onClick?.(event)
      ctx?.onOpenChange(true)
    },
  })
}

function AlertDialogContent({
  className,
  children,
  ref,
}: {
  className?: string
  children: React.ReactNode
  initialFocus?: unknown
  ref?: React.Ref<HTMLDivElement>
}) {
  const ctx = React.useContext(AlertDialogContext)

  React.useEffect(() => {
    if (!ctx?.open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation()
        ctx.onOpenChange(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [ctx])

  if (!ctx?.open) return null

  return (
    <div
      data-slot="alert-dialog-overlay"
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
    >
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        data-slot="alert-dialog-content"
        tabIndex={-1}
        className={cn(
          "grid w-full max-w-md gap-4 rounded-xl border bg-background p-6 text-foreground shadow-xl outline-none",
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn("flex flex-col gap-2 text-left", className)}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="alert-dialog-title"
      className={cn("text-base font-semibold leading-none", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="alert-dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const ctx = React.useContext(AlertDialogContext)
  return (
    <Button
      type="button"
      variant="outline"
      onClick={(event) => {
        onClick?.(event)
        ctx?.onOpenChange(false)
      }}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
}
