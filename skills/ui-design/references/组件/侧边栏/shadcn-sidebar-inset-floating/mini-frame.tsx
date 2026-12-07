// 候选页迷你应用框：把 shadcn 的 SidebarProvider / Sidebar 收进 560px 高的框里，并在框里模拟窄屏抽屉。
// - 桌面：Provider 的 min-h-svh 改成 h-full，Sidebar 容器的 fixed / h-svh 改成 absolute / h-full（相对迷你框）
// - 窄屏：@/ui/sidebar 的 isMobile 按浏览器窗口判断，候选页里永远是桌面，所以窄屏时不用 @/ui 的 Sheet（它 portal 到 body、
//   会盖住整页），改成框内 absolute 的抽屉，样式照 SheetContent（w 18rem、遮罩 bg-black/50、开 500ms / 关 300ms 滑入）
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

/** 和 @/ui/sidebar 的 useSidebar 一样，只是窄屏演示时 isMobile 为 true（下拉菜单朝下弹，同原作手机端） */
export function useSidebar() {
  const ctx = useUISidebar()
  const mobile = useMiniMobile()
  return { ...ctx, isMobile: ctx.isMobile || mobile }
}

export function MiniApp({
  mobile,
  style,
  children,
}: {
  mobile: boolean
  style?: React.CSSProperties
  children: React.ReactNode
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
            mobile && "mx-auto w-[390px] max-w-full border-x bg-background"
          )}
        >
          <MiniContext.Provider value={ctx}>
            <SidebarProvider
              // 窄屏时桌面态固定为展开；toggleSidebar 发来的 false 当作「切换抽屉」，
              // 其余 setOpen(true)（如 sidebar-09 点图标）原作在手机上也不影响抽屉，忽略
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
        </div>
      </div>
    </div>
  )
}

/** 替换 @/ui/sidebar 的 Sidebar：桌面相对迷你框定位，窄屏渲染成框内抽屉 */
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
              ? "opacity-100 duration-500"
              : "pointer-events-none opacity-0 duration-300"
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
            // 原作手机上 SidebarRail 被 sm:flex 隐藏、悬停才出的 ··· 常显
            "[&_[data-sidebar=menu-action]]:opacity-100 [&_[data-sidebar=rail]]:hidden",
            side === "left" ? "left-0 border-r" : "right-0 border-l",
            openMobile
              ? "translate-x-0 duration-500"
              : cn(
                  "duration-300",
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
