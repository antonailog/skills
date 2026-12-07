// 移植替代：0nlyType 的 sheet（https://thedirectors.agency/ui/r/sheet.json，MIT）建在原生 <dialog> 和未拉的 dialog 组件上，
// showModal 会进浏览器顶层、盖满整个窗口，没法开在候选页的手机框里。这里只做侧栏窄屏用到的部分：
// Sheet / SheetTrigger / SheetContent（side、spine 样式）/ SheetSpine / SheetTitle，开在 container 里，点遮罩或按 Esc 关闭；
// 样式仍用原作 sheet.css 的 .ot-sheet（[open] 换成 [data-open]），遮罩是近似
import * as React from "react"
import { createPortal } from "react-dom"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

type Ctx = { open: boolean; setOpen: (open: boolean) => void; titleId: string }
const SheetContext = React.createContext<Ctx | null>(null)
const useSheet = () => React.useContext(SheetContext)!

function Sheet({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children?: React.ReactNode }) {
  const titleId = React.useId()
  return <SheetContext.Provider value={{ open, setOpen: onOpenChange, titleId }}>{children}</SheetContext.Provider>
}

function SheetTrigger({ asChild, onClick, ...props }: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const { open, setOpen } = useSheet()
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e)
        if (!e.defaultPrevented) setOpen(true)
      }}
      {...props}
    />
  )
}

function SheetContent({
  className,
  side = "end",
  container,
  children,
  ...props
}: React.ComponentProps<"div"> & { side?: "start" | "end"; container: HTMLElement | null }) {
  const { open, setOpen, titleId } = useSheet()
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    ref.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.contains(document.activeElement)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, setOpen])

  if (!container) return null
  return createPortal(
    <>
      <div className="otsr-backdrop" data-open={open || undefined} onClick={() => setOpen(false)} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        inert={!open || undefined}
        data-slot="sheet-content"
        data-side={side}
        data-open={open || undefined}
        className={cn("ot-sheet", className)}
        {...props}
      >
        {children}
      </div>
    </>,
    container,
  )
}

/** The sheet's name, running up its spine like a book's. Decorative: the visible title is SheetTitle. */
function SheetSpine({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="sheet-spine" aria-hidden="true" className={cn("ot-sheet-spine", className)} {...props} />
}

function SheetTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const { titleId } = useSheet()
  return <h2 data-slot="sheet-title" id={titleId} className={cn("ot-sheet-title", className)} {...props} />
}

export { Sheet, SheetTrigger, SheetContent, SheetSpine, SheetTitle }
