// 来源：https://ui.shadcn.com/view/new-york-v4/dashboard-01（shadcn-ui/ui registry new-york-v4），许可证 MIT
// 移植：保留官方 dashboard-01 完整 inset 侧栏 + 48px 顶栏 + 4 张 KPI 卡片 + 交互面积图 + @tanstack/react-table v9 与 @dnd-kit/* 驱动的可拖拽重排表格与明细抽屉。
// 为适配 560px 迷你应用框，Sidebar/Provider 改由 mini-frame 收口（桌面 absolute 相对框内定位，窄屏用框内抽屉模拟 Sheet），行明细抽屉收口为框内 absolute 面板避免抢 Esc。
import * as React from "react"
import { IconTrendingUp, IconX } from "@tabler/icons-react"

import { VariantTabs } from "@/lib/variant-tabs"
import { Button } from "@/ui/button"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select"
import { Separator } from "@/ui/separator"
import { SidebarInset, SidebarTrigger } from "@/ui/sidebar"

import { AppSidebar } from "./app-sidebar"
import { ChartAreaInteractive } from "./chart-area-interactive"
import { DataTable, INITIAL_ROWS, type DashboardRow } from "./data-table"
import { MiniApp } from "./mini-frame"
import { SectionCards } from "./section-cards"

const VIEWS = [
  { key: "desktop", label: "桌面" },
  { key: "mobile", label: "窄屏" },
] as const

export default function Demo() {
  const [view, setView] = React.useState<string>("desktop")
  const [activeNav, setActiveNav] = React.useState("Dashboard")
  const [rows, setRows] = React.useState<DashboardRow[]>(INITIAL_ROWS)
  const [detailRow, setDetailRow] = React.useState<DashboardRow | null>(null)
  const mobile = view === "mobile"

  const handleSaveDetail = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!detailRow) return
    setRows((prev) =>
      prev.map((r) => (r.id === detailRow.id ? detailRow : r))
    )
    setDetailRow(null)
  }

  const detailDrawer = detailRow ? (
    <div className="absolute inset-0 z-40 flex justify-end">
      <div
        aria-hidden
        onClick={() => setDetailRow(null)}
        className="absolute inset-0 bg-black/40"
      />
      <div
        role="dialog"
        aria-label={detailRow.header}
        className="relative z-10 flex h-full w-[340px] max-w-full flex-col border-l bg-background shadow-xl"
      >
        <div className="flex items-start justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-base font-semibold">{detailRow.header}</h2>
            <p className="text-xs text-muted-foreground">
              Showing total visitors for the last 6 months
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => setDetailRow(null)}
            aria-label="Close detail"
          >
            <IconX className="size-4" />
          </Button>
        </div>
        <form
          onSubmit={handleSaveDetail}
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 text-sm"
        >
          <div className="rounded-lg border bg-muted/40 p-3">
            <div className="flex items-center gap-2 font-medium">
              Trending up by 5.2% this month
              <IconTrendingUp className="size-4" />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Total visitors increased across desktop and mobile cohorts.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="detail-header">Header</Label>
            <Input
              id="detail-header"
              value={detailRow.header}
              onChange={(e) =>
                setDetailRow({ ...detailRow, header: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>Type</Label>
              <Select
                value={detailRow.type}
                onValueChange={(v) => setDetailRow({ ...detailRow, type: v })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cover page">Cover page</SelectItem>
                  <SelectItem value="Table of contents">
                    Table of contents
                  </SelectItem>
                  <SelectItem value="Narrative">Narrative</SelectItem>
                  <SelectItem value="Technical content">
                    Technical content
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Status</Label>
              <Select
                value={detailRow.status}
                onValueChange={(v) => setDetailRow({ ...detailRow, status: v })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Done">Done</SelectItem>
                  <SelectItem value="In Process">In Process</SelectItem>
                  <SelectItem value="Not Started">Not Started</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="detail-target">Target</Label>
              <Input
                id="detail-target"
                value={detailRow.target}
                onChange={(e) =>
                  setDetailRow({ ...detailRow, target: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="detail-limit">Limit</Label>
              <Input
                id="detail-limit"
                value={detailRow.limit}
                onChange={(e) =>
                  setDetailRow({ ...detailRow, limit: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Reviewer</Label>
            <Select
              value={detailRow.reviewer}
              onValueChange={(v) => setDetailRow({ ...detailRow, reviewer: v })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Eddie Lake">Eddie Lake</SelectItem>
                <SelectItem value="Jamik Tashpulatov">
                  Jamik Tashpulatov
                </SelectItem>
                <SelectItem value="Assign reviewer">Assign reviewer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-auto flex gap-2 border-t pt-4">
            <Button type="submit" className="flex-1">
              Submit
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDetailRow(null)}
            >
              Done
            </Button>
          </div>
        </form>
      </div>
    </div>
  ) : null

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <VariantTabs items={VIEWS} value={view} onChange={setView} />
      </div>
      <MiniApp
        key={view}
        mobile={mobile}
        overlay={detailDrawer}
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 64)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar
          variant="inset"
          activeItem={activeNav}
          onSelect={setActiveNav}
          onQuickCreate={() => {
            const nextId = Math.max(0, ...rows.map((r) => r.id)) + 1
            const created: DashboardRow = {
              id: nextId,
              header: `Quick Draft ${nextId}`,
              type: "Narrative",
              status: "In Process",
              target: "20",
              limit: "15",
              reviewer: "Eddie Lake",
            }
            setRows((prev) => [created, ...prev])
            setDetailRow(created)
          }}
        />
        <SidebarInset className="min-h-0 overflow-hidden">
          <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear">
            <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mx-2 data-[orientation=vertical]:h-4"
              />
              <h1 className="text-base font-medium">
                {activeNav === "Dashboard" ? "Documents" : activeNav}
              </h1>
              <div className="ml-auto flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden text-xs text-muted-foreground sm:flex"
                  onClick={() => setActiveNav("Documents")}
                >
                  GitHub
                </Button>
              </div>
            </div>
          </header>
          <div className="flex flex-1 flex-col overflow-y-auto">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <SectionCards />
                <div className="px-4 lg:px-6">
                  <ChartAreaInteractive mobile={mobile} />
                </div>
                <DataTable
                  rows={rows}
                  onRowsChange={setRows}
                  onOpenDetail={setDetailRow}
                />
              </div>
            </div>
          </div>
        </SidebarInset>
      </MiniApp>
    </div>
  )
}
