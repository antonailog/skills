// 来源：https://ui.shadcn.com/view/new-york-v4/sidebar-09 （shadcn-ui/ui registry new-york-v4 blocks/sidebar-09），许可证 MIT
// 移植：app-sidebar / nav-user 原样复制，只换 import；底层直接用 @/ui/sidebar。
// Sidebar 和 useSidebar 改从 mini-frame 取：桌面把 min-h-svh / fixed / h-svh 改成相对 560px 迷你框；
// 顶部「桌面 / 窄屏」切换，窄屏用框内抽屉模拟原作手机端的 Sheet（原作手机上第二栏 md:flex 不显示，抽屉里只有图标栏）。
// 主内容区照原作 page.tsx（sticky 顶栏 + 24 条占位），在框内滚动。
import { useState } from "react"

import { VariantTabs } from "@/lib/variant-tabs"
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
  const md = mobile ? "hidden" : "hidden md:block"

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VIEWS} value={view} onChange={setView} />
      <MiniApp
        key={view}
        mobile={mobile}
        style={{ "--sidebar-width": "350px" } as React.CSSProperties}
      >
        <AppSidebar />
        <SidebarInset className="min-h-0 overflow-y-auto">
          <header className="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-background p-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className={md}>
                  <BreadcrumbLink href="#">All Inboxes</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className={md} />
                <BreadcrumbItem>
                  <BreadcrumbPage>Inbox</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4">
            {Array.from({ length: 24 }).map((_, index) => (
              <div
                key={index}
                className="aspect-video h-12 w-full rounded-lg bg-muted/50"
              />
            ))}
          </div>
        </SidebarInset>
      </MiniApp>
    </div>
  )
}
