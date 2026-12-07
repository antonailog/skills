// 来源：https://ui.shadcn.com/view/new-york-v4/sidebar-07 （shadcn-ui/ui registry new-york-v4 blocks/sidebar-07），许可证 MIT
// 移植：app-sidebar / nav-main / nav-projects / nav-user / team-switcher 原样复制，只换 import；底层直接用 @/ui/sidebar。
// Sidebar 和 useSidebar 改从 mini-frame 取：桌面把 min-h-svh / fixed / h-svh 改成相对 560px 迷你框；
// 顶部「桌面 / 窄屏」切换，窄屏用框内抽屉模拟原作手机端的 Sheet（@/ui 的 Sheet 会 portal 到 body 盖住整页）。
// 主内容区照原作 page.tsx；窄屏时把原作 md: 断点下的样式（面包屑首项、三列网格）按手机端处理。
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

import { AppSidebar } from "./app-sidebar"
import { MiniApp } from "./mini-frame"

const VIEWS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

export default function Demo() {
  const [view, setView] = useState<string>("desktop")
  const mobile = view === "mobile"

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      <MiniApp key={view} mobile={mobile}>
        <AppSidebar />
        <SidebarInset className="min-h-0 overflow-y-auto">
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem className={mobile ? "hidden" : "hidden md:block"}>
                    <BreadcrumbLink href="#">Build Your Application</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className={mobile ? "hidden" : "hidden md:block"} />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Data Fetching</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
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
        </SidebarInset>
      </MiniApp>
    </div>
  )
}
