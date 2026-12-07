// 来源：https://ui.shadcn.com/view/new-york-v4/sidebar-08 （inset）、https://ui.shadcn.com/view/new-york-v4/sidebar-04 （floating）（shadcn-ui/ui registry new-york-v4），许可证 MIT
// 移植：sidebar-08 的 app-sidebar（改名 inset-app-sidebar）/ nav-main / nav-projects / nav-secondary / nav-user、sidebar-04 的 app-sidebar（改名 floating-app-sidebar）原样复制，只换 import；底层直接用 @/ui/sidebar。
// Sidebar 和 useSidebar 改从 mini-frame 取：桌面把 min-h-svh / fixed / h-svh 改成相对 560px 迷你框；顶部切换 Inset / Floating，
// 另一组「桌面 / 窄屏」切换，窄屏用框内抽屉模拟原作手机端的 Sheet。主内容区照两个 block 的 page.tsx；窄屏时按手机端处理 md: 断点样式。
import { useState } from "react"

import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/ui/breadcrumb"
import { Separator } from "@/ui/separator"
import { SidebarInset, SidebarTrigger } from "@/ui/sidebar"

import { AppSidebar as FloatingAppSidebar } from "./floating-app-sidebar"
import { AppSidebar as InsetAppSidebar } from "./inset-app-sidebar"
import { MiniApp } from "./mini-frame"

const VARIANTS = [
  { key: "inset", label: "Inset · sidebar-08" },
  { key: "floating", label: "Floating · sidebar-04" },
] as const

const VIEWS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

function PageBody({ mobile }: { mobile: boolean }) {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <div className={cn("grid auto-rows-min gap-4", !mobile && "md:grid-cols-3")}>
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
        <div className="aspect-video rounded-xl bg-muted/50" />
      </div>
      <div
        className={cn(
          "flex-1 rounded-xl bg-muted/50",
          mobile ? "min-h-[100vh]" : "min-h-[100vh] md:min-h-min"
        )}
      />
    </div>
  )
}

function Crumbs({ mobile }: { mobile: boolean }) {
  const md = mobile ? "hidden" : "hidden md:block"
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem className={md}>
          <BreadcrumbLink href="#">Build Your Application</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className={md} />
        <BreadcrumbItem>
          <BreadcrumbPage>Data Fetching</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export default function Demo() {
  const [variant, setVariant] = useState<string>("inset")
  const [view, setView] = useState<string>("desktop")
  const mobile = view === "mobile"

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={VARIANTS} value={variant} onChange={setVariant} />
        <VariantTabs items={VIEWS} value={view} onChange={setView} />
      </div>
      {variant === "inset" ? (
        <MiniApp key={`inset-${view}`} mobile={mobile}>
          <InsetAppSidebar />
          <SidebarInset className="min-h-0 overflow-y-auto">
            <header className="flex h-16 shrink-0 items-center gap-2">
              <div className="flex items-center gap-2 px-4">
                <SidebarTrigger className="-ml-1" />
                <Separator
                  orientation="vertical"
                  className="mr-2 data-[orientation=vertical]:h-4"
                />
                <Crumbs mobile={mobile} />
              </div>
            </header>
            <PageBody mobile={mobile} />
          </SidebarInset>
        </MiniApp>
      ) : (
        <MiniApp
          key={`floating-${view}`}
          mobile={mobile}
          style={{ "--sidebar-width": "19rem" } as React.CSSProperties}
        >
          <FloatingAppSidebar />
          <SidebarInset className="min-h-0 overflow-y-auto">
            <header className="flex h-16 shrink-0 items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              <Crumbs mobile={mobile} />
            </header>
            <PageBody mobile={mobile} />
          </SidebarInset>
        </MiniApp>
      )}
    </div>
  )
}
