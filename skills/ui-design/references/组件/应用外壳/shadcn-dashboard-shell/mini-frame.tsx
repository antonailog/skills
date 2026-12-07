import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Sidebar as UISidebar,
  SidebarProvider,
  useSidebar as useUISidebar,
} from "@/ui/sidebar"

type MiniCtx = {
  mobile: boolean
  openMobile: boolean
  setOpenMobile: React.Dispatch<React.SetStateAction<boolean>>
}

const MiniContext = React.createContext<MiniCtx | null>(null)

export function useMiniMobile() {
  return React.useContext(MiniContext)?.mobile ?? false
}

export function useSidebar() {
  const ctx = useUISidebar()
  const mobile = useMiniMobile()
  return {
    ...ctx,
    isMobile: ctx.isMobile || mobile,
    openMobile: mobile ? (React.useContext(MiniContext)?.openMobile ?? false) : ctx.openMobile,
    setOpenMobile: mobile
      ? (React.useContext(MiniContext)?.setOpenMobile ?? ctx.setOpenMobile)
      : ctx.setOpenMobile,
  }
}

export function MiniApp({
  mobile,
  style,
  children,
  overlay,
}: {
  mobile: boolean
  style?: React.CSSProperties
  children: React.ReactNode
  overlay?: React.ReactNode
}) {
  const [open, setOpen] = React.useState(true)
  const [openMobile, setOpenMobile] = React.useState(false)
  const ctx = React.useMemo(
    () => ({ mobile, openMobile, setOpenMobile }),
    [mobile, openMobile]
  )

  return (
    <div className="relative isolate h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className={cn("h-full", mobile && "bg-muted/40")}>
        <div
          className={cn(
            "relative h-full overflow-hidden",
            mobile && "mx-auto w-[400px] max-w-full border-x bg-background"
          )}
        >
          <MiniContext.Provider value={ctx}>
            <SidebarProvider
              open={mobile || open}
              onOpenChange={(v) => {
                if (!mobile) setOpen(v)
                else if (!v) setOpenMobile((o) => !o)
              }}
              className="h-full min-h-0"
              style={style}
            >
              {children}
            </SidebarProvider>
          </MiniContext.Provider>
          {overlay}
        </div>
      </div>
    </div>
  )
}

export function Sidebar({
  className,
  collapsible = "offcanvas",
  side = "left",
  children,
  ...props
}: React.ComponentProps<typeof UISidebar>) {
  const mini = React.useContext(MiniContext)

  if (mini?.mobile && collapsible !== "none") {
    const { openMobile, setOpenMobile } = mini
    return (
      <>
        <div
          aria-hidden
          onClick={() => setOpenMobile(false)}
          className={cn(
            "absolute inset-0 z-50 bg-black/50 transition-opacity",
            openMobile
              ? "opacity-100 duration-300"
              : "pointer-events-none opacity-0 duration-200"
          )}
        />
        <div
          role="dialog"
          aria-label="Sidebar"
          inert={!openMobile}
          onKeyDown={(e) => e.key === "Escape" && setOpenMobile(false)}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className={cn(
            "absolute inset-y-0 z-50 flex h-full w-(--sidebar-width) flex-col bg-sidebar p-0 text-sidebar-foreground shadow-lg transition ease-in-out",
            "[&_[data-sidebar=menu-action]]:opacity-100 [&_[data-sidebar=rail]]:hidden",
            side === "left" ? "left-0 border-r" : "right-0 border-l",
            openMobile
              ? "translate-x-0 duration-300"
              : cn(
                  "duration-200",
                  side === "left" ? "-translate-x-full" : "translate-x-full"
                )
          )}
          style={{ "--sidebar-width": "18rem" } as React.CSSProperties}
        >
          <div className="flex h-full w-full flex-col">{children}</div>
        </div>
      </>
    )
  }

  return (
    <UISidebar
      side={side}
      collapsible={collapsible}
      className={cn(collapsible !== "none" && "absolute h-full", className)}
      {...props}
    >
      {children}
    </UISidebar>
  )
}
