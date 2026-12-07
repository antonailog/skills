// 来源：https://ui.watermelon.sh/dashboard/capitalio-dashboard | 许可证：MIT
// 移植说明：完整使用原作 Recharts 图表组件（AreaChart / BarChart / PieChart + DashboardChartTooltip）、Base UI 可折叠侧栏、Monthly/Weekly/Quarterly/Yearly 周期切换、资产类型筛选及浅/暗双主题切换；仅将外链 DiceBear 头像替换为离线 SVG data URI，并将 h-svh 适配为 560px 迷你应用框，CSS/keyframes 与 SVG id 均加 watermelon-capitalio-wealth 前缀。

import type { ReactNode } from "react"
import { AnalyticsPage } from "./analytics-page"
import { DashboardPage } from "./dashboard-page"
import { DashboardNavigationProvider, useDashboardNavigation } from "./navigation"
import { DashboardSidebar } from "./sidebar"
import { DashboardTopbar } from "./topbar"
import { getPageTitle } from "./data"
import { DashboardCard } from "./shared"
import { Button } from "@/ui/button"
import { cn } from "@/lib/utils"
import "./dashboard.css"

function SecondaryRouteView({ pathname }: { pathname: string }) {
  const { navigate } = useDashboardNavigation()
  const title = getPageTitle(pathname)
  return (
    <section className="flex min-h-full items-center justify-center p-8">
      <DashboardCard className="max-w-md space-y-3 text-center">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">
          原作模板中「Dashboard」与「Analytics」为完整交互页面，其余导航项为壳层预留子路由。
        </p>
        <div className="flex justify-center gap-2 pt-1">
          <Button type="button" size="sm" onClick={() => navigate("/")}>
            返回 Overview
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => navigate("/analytics")}>
            查看 Analytics
          </Button>
        </div>
      </DashboardCard>
    </section>
  )
}

function DashboardShell() {
  const { pathname, theme } = useDashboardNavigation()

  let content: ReactNode = <DashboardPage />
  if (pathname === "/analytics") {
    content = <AnalyticsPage />
  } else if (pathname !== "/") {
    content = <SecondaryRouteView pathname={pathname} />
  }

  return (
    <div
      className={cn(
        "watermelon-capitalio-wealth flex h-full w-full overflow-hidden",
        theme === "dark" ? "dark" : "force-light",
      )}
    >
      <DashboardSidebar />
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background">
        <div className="shadow-custom flex min-h-0 min-w-0 flex-1 flex-col">
          <DashboardTopbar />
          <div className="min-h-0 flex-1 overflow-y-auto">{content}</div>
        </div>
      </main>
    </div>
  )
}

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <DashboardNavigationProvider>
        <DashboardShell />
      </DashboardNavigationProvider>
    </div>
  )
}
