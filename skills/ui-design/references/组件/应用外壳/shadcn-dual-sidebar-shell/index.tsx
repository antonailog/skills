// 来源：https://ui.shadcn.com/view/new-york-v4/sidebar-15 （shadcn-ui/ui registry new-york-v4），许可证：MIT
// 移植：sidebar-15 的 11 个块文件原样搬入，底层复用 @/ui/sidebar；左栏经 mini-frame 适配 560px 迷你框（桌面 absolute h-full、窄屏框内抽屉），右栏 sticky h-svh 改 h-full 且在窄屏隐藏（还原原作 hidden lg:flex）。
// 工程未装 react-day-picker，右侧 DatePicker 用轻量自写 Calendar 还原同款日历网格；左侧导航与右侧日历分组支持真实点击切换与勾选。
import { useState } from "react"

import { VariantTabs } from "@/lib/variant-tabs"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/ui/breadcrumb"
import { Separator } from "@/ui/separator"
import { SidebarInset, SidebarTrigger } from "@/ui/sidebar"

import { MiniApp } from "./mini-frame"
import { SidebarLeft } from "./sidebar-left"
import { SidebarRight } from "./sidebar-right"

const VIEWS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

export default function Demo() {
  const [view, setView] = useState<string>("desktop")
  const [activeTitle, setActiveTitle] = useState(
    "Project Management & Task Tracking"
  )
  const [selectedDate, setSelectedDate] = useState(() => new Date(2025, 5, 12))
  const mobile = view === "mobile"

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={VIEWS} value={view} onChange={setView} />
      </div>
      <MiniApp key={view} mobile={mobile}>
        <SidebarLeft activeTitle={activeTitle} onSelect={setActiveTitle} />
        <SidebarInset className="min-h-0 overflow-y-auto">
          <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 bg-background">
            <div className="flex flex-1 items-center gap-2 px-3">
              <SidebarTrigger />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbPage className="line-clamp-1">
                      {activeTitle}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div className="mx-auto flex h-24 w-full max-w-3xl items-center justify-between rounded-xl bg-muted/50 px-5">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {activeTitle}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Selected date:{" "}
                  {selectedDate.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            <div className="mx-auto h-[520px] w-full max-w-3xl shrink-0 rounded-xl bg-muted/50" />
          </div>
        </SidebarInset>
        <SidebarRight
          mobile={mobile}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      </MiniApp>
    </div>
  )
}
