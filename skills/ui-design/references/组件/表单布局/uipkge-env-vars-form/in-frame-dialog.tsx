import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type InFrameDialogContextValue = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const InFrameDialogContext =
  React.createContext<InFrameDialogContextValue | null>(null)

function Dialog({
  open = false,
  onOpenChange,
  children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) {
  const handleChange = React.useCallback(
    (next: boolean) => onOpenChange?.(next),
    [onOpenChange]
  )

  return (
    <InFrameDialogContext.Provider
      value={{ open, onOpenChange: handleChange }}
    >
      {children}
    </InFrameDialogContext.Provider>
  )
}

function DialogContent({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const ctx = React.useContext(InFrameDialogContext)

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
      data-slot="dialog-overlay"
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          ctx.onOpenChange(false)
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        data-slot="dialog-content"
        className={cn(
          "relative grid max-h-[calc(100%-1rem)] w-full max-w-lg gap-4 overflow-y-auto rounded-lg border bg-background p-6 text-foreground shadow-xl",
          className
        )}
      >
        {children}
        <button
          type="button"
          onClick={() => ctx.onOpenChange(false)}
          aria-label="Close"
          className="absolute top-4 right-4 cursor-pointer rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:outline-none"
        >
          <XIcon className="size-4" />
        </button>
      </div>
    </div>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5 text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="dialog-title"
      className={cn("text-base leading-none font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
}
