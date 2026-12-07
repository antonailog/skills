// 来源：https://ui.shadcn.com/blocks/sidebar#sidebar-16 （https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/blocks/sidebar-16/components/site-header.tsx），许可证 MIT
// 移植：site-header / search-form 照抄在本文件，侧边栏各部分照抄进 app-sidebar.tsx；shadcn sidebar、sheet 复制进本文件夹改成相对迷你应用框：
// 侧栏容器 fixed + h-svh 改 absolute + h-full，⌘B 从 window 改成只在框内生效，去掉写 cookie；窄屏不再按浏览器窗口判断，改由顶部「桌面 / 窄屏」切换，
// 窄屏抽屉 portal 进框内；页面里的 sm: / md: 断点改成按框宽的容器查询；头像图片本地内联。
import { useState } from "react"
import { SidebarIcon, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { VariantTabs } from "@/lib/variant-tabs"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/ui/breadcrumb"
import { Button } from "@/ui/button"
import { Label } from "@/ui/label"
import { Separator } from "@/ui/separator"
import { SidebarInput, SidebarInset, SidebarProvider, useSidebar } from "./sidebar"
import { AppSidebar } from "./app-sidebar"

const VARIANTS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

function SearchForm({ ...props }: React.ComponentProps<"form">) {
  return (
    <form {...props} onSubmit={(e) => e.preventDefault()}>
      <div className="relative">
        <Label htmlFor="shadcn-site-header-search" className="sr-only">
          Search
        </Label>
        <SidebarInput
          id="shadcn-site-header-search"
          placeholder="Type to search..."
          className="h-8 pl-7"
        />
        <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50 select-none" />
      </div>
    </form>
  )
}

function SiteHeader() {
  const { toggleSidebar } = useSidebar()

  return (
    <header className="sticky top-0 z-50 flex w-full items-center border-b bg-background">
      <div className="flex h-(--header-height) w-full items-center gap-2 px-4">
        <Button
          className="h-8 w-8"
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
        >
          <SidebarIcon />
        </Button>
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb className="hidden @min-[40rem]:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Build Your Application</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Data Fetching</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <SearchForm className="w-full @min-[40rem]:ml-auto @min-[40rem]:w-auto" />
      </div>
    </header>
  )
}

export default function Demo() {
  const [v, setV] = useState<string>("desktop")
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const mobile = v === "mobile"

  return (
    <div className="flex w-full flex-col gap-3">
      <VariantTabs items={VARIANTS} value={v} onChange={setV} />
      <div
        className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background"
        // 演示里的链接都是 href="#"，拦掉跳转，免得把候选页滚回顶部
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a[href^="#"]')) e.preventDefault()
        }}
      >
        <div
          ref={setBox}
          className={cn(
            "@container relative h-full [--header-height:calc(--spacing(14))]",
            mobile && "mx-auto w-[390px] border-x"
          )}
        >
          <div className="h-full overflow-y-auto overscroll-contain">
            <SidebarProvider
              key={v}
              // tabIndex=-1：点框里任意处就把焦点留在框内，⌘B 才能生效
              tabIndex={-1}
              className="flex flex-col outline-none"
              isMobile={mobile}
              portalContainer={box}
            >
              <SiteHeader />
              <div className="flex flex-1">
                <AppSidebar />
                <SidebarInset>
                  <div className="flex flex-1 flex-col gap-4 p-4">
                    <div className="grid auto-rows-min gap-4 @3xl:grid-cols-3">
                      <div className="aspect-video rounded-xl bg-muted/50" />
                      <div className="aspect-video rounded-xl bg-muted/50" />
                      <div className="aspect-video rounded-xl bg-muted/50" />
                    </div>
                    <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 @3xl:min-h-min" />
                  </div>
                </SidebarInset>
              </div>
            </SidebarProvider>
          </div>
        </div>
      </div>
    </div>
  )
}
