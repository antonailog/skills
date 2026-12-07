// 来源：https://uipkge.dev/blocks/usage-metering-dashboard | 许可证：MIT
// 移植说明：补齐工程未包含的 Card/Progress/Table 及 warning/success 语义色徽章，外层适配 560px 迷你应用框并增强阈值下拉与扩容开关实时联动、框内切换套餐浮层。

import * as React from "react"
import { Activity, ArrowDownUp, ArrowUpRight, Check, Cpu, Database, ShieldCheck, TriangleAlert, X, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select"
import { Separator } from "@/ui/separator"
import { Switch } from "@/ui/switch"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui"

interface UsageEvent {
  id: string
  timestamp: string
  service: string
  description: string
  volume: string
  status: "warning" | "normal"
  statusLabel: string
}

const events: UsageEvent[] = [
  {
    id: "evt-1",
    timestamp: "Aug 18, 2026 14:22",
    service: "API Gateway",
    description: "Spike: Batch sync job",
    volume: "+240,000 reqs",
    status: "warning",
    statusLabel: "High Spike",
  },
  {
    id: "evt-2",
    timestamp: "Aug 17, 2026 09:15",
    service: "Vector Storage",
    description: "Index re-indexing & optimization",
    volume: "+12.4 GB",
    status: "normal",
    statusLabel: "Normal",
  },
  {
    id: "evt-3",
    timestamp: "Aug 16, 2026 22:40",
    service: "Compute Cluster",
    description: "Model inference burst job",
    volume: "+85.0 hrs",
    status: "normal",
    statusLabel: "Normal",
  },
  {
    id: "evt-4",
    timestamp: "Aug 15, 2026 11:05",
    service: "CDN Edge",
    description: "Media cache invalidation & egress",
    volume: "+64.2 GB",
    status: "normal",
    statusLabel: "Normal",
  },
  {
    id: "evt-5",
    timestamp: "Aug 14, 2026 18:30",
    service: "API Gateway",
    description: "Webhook delivery retry storm",
    volume: "+180,000 reqs",
    status: "warning",
    statusLabel: "High Spike",
  },
]

type PlanKey = "scale" | "enterprise"

interface MeterMetric {
  id: string
  title: string
  icon: typeof Activity
  usedLabel: string
  limitLabel: string
  percent: number
  remainingLabel: string
  projectedLabel: string
  projectedNote: string
  isOverage: boolean
  defaultBarClass: string
}

const PLAN_CONFIG: Record<
  PlanKey,
  {
    badge: string
    baseName: string
    basePrice: number
    overagePrice: number
    overageBadge: string
    hardCap: string
    metrics: MeterMetric[]
  }
> = {
  scale: {
    badge: "Scale Plan — $199/mo",
    baseName: "Scale Plan Base Subscription",
    basePrice: 199,
    overagePrice: 15,
    overageBadge: "150K @ $0.10 / 1K",
    hardCap: "$300.00 / mo",
    metrics: [
      {
        id: "api",
        title: "API Requests",
        icon: Activity,
        usedLabel: "1.84M",
        limitLabel: "/ 2.0M limit",
        percent: 92,
        remainingLabel: "160K remaining",
        projectedLabel: "2.15M",
        projectedNote: "+150K overage (~$15.00)",
        isOverage: true,
        defaultBarClass: "bg-amber-500",
      },
      {
        id: "compute",
        title: "Compute Hours",
        icon: Cpu,
        usedLabel: "420",
        limitLabel: "/ 1,000 hrs limit",
        percent: 42,
        remainingLabel: "580 hrs remaining",
        projectedLabel: "700 hrs",
        projectedNote: "Within allowance (300 hrs headroom)",
        isOverage: false,
        defaultBarClass: "bg-emerald-500",
      },
      {
        id: "vector",
        title: "Vector Storage",
        icon: Database,
        usedLabel: "78 GB",
        limitLabel: "/ 100 GB limit",
        percent: 78,
        remainingLabel: "22 GB remaining",
        projectedLabel: "84 GB",
        projectedNote: "Within allowance (16 GB headroom)",
        isOverage: false,
        defaultBarClass: "bg-primary",
      },
      {
        id: "bandwidth",
        title: "Bandwidth / Egress",
        icon: ArrowDownUp,
        usedLabel: "412 GB",
        limitLabel: "/ 500 GB limit",
        percent: 82.4,
        remainingLabel: "88 GB remaining",
        projectedLabel: "485 GB",
        projectedNote: "Within allowance (15 GB headroom)",
        isOverage: false,
        defaultBarClass: "bg-primary",
      },
    ],
  },
  enterprise: {
    badge: "Enterprise Plan — $499/mo",
    baseName: "Enterprise Plan Base Subscription",
    basePrice: 499,
    overagePrice: 0,
    overageBadge: "Included in tier",
    hardCap: "$1,000.00 / mo",
    metrics: [
      {
        id: "api",
        title: "API Requests",
        icon: Activity,
        usedLabel: "1.84M",
        limitLabel: "/ 5.0M limit",
        percent: 36.8,
        remainingLabel: "3.16M remaining",
        projectedLabel: "2.15M",
        projectedNote: "Within allowance (2.85M headroom)",
        isOverage: false,
        defaultBarClass: "bg-emerald-500",
      },
      {
        id: "compute",
        title: "Compute Hours",
        icon: Cpu,
        usedLabel: "420",
        limitLabel: "/ 2,500 hrs limit",
        percent: 16.8,
        remainingLabel: "2,080 hrs remaining",
        projectedLabel: "700 hrs",
        projectedNote: "Within allowance (1,800 hrs headroom)",
        isOverage: false,
        defaultBarClass: "bg-emerald-500",
      },
      {
        id: "vector",
        title: "Vector Storage",
        icon: Database,
        usedLabel: "78 GB",
        limitLabel: "/ 250 GB limit",
        percent: 31.2,
        remainingLabel: "172 GB remaining",
        projectedLabel: "84 GB",
        projectedNote: "Within allowance (166 GB headroom)",
        isOverage: false,
        defaultBarClass: "bg-emerald-500",
      },
      {
        id: "bandwidth",
        title: "Bandwidth / Egress",
        icon: ArrowDownUp,
        usedLabel: "412 GB",
        limitLabel: "/ 1,500 GB limit",
        percent: 27.5,
        remainingLabel: "1.09 TB remaining",
        projectedLabel: "485 GB",
        projectedNote: "Within allowance (1.01 TB headroom)",
        isOverage: false,
        defaultBarClass: "bg-emerald-500",
      },
    ],
  },
}

export function UsageMeteringDashboard({ className }: { className?: string }) {
  const [autoScaleProtection, setAutoScaleProtection] = React.useState(true)
  const [alertThreshold, setAlertThreshold] = React.useState("90")
  const [plan, setPlan] = React.useState<PlanKey>("scale")
  const [planDrawerOpen, setPlanDrawerOpen] = React.useState(false)

  const thresholdNum = Number(alertThreshold)
  const activePlan = PLAN_CONFIG[plan]
  const projectedTotal = activePlan.basePrice + activePlan.overagePrice

  return (
    <div
      data-slot="usage-metering-dashboard"
      className={cn("mx-auto w-full max-w-none space-y-6", className)}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
            Usage &amp; Metering
          </h1>
          <p className="text-muted-foreground text-sm">
            Monitor your organization&apos;s resource consumption and billing cycle limits.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 gap-1.5"
            onClick={() => setPlanDrawerOpen(true)}
          >
            <Zap className="size-4 fill-amber-500 text-amber-500" />
            <span>Change Plan</span>
            <ArrowUpRight className="text-muted-foreground size-3.5" />
          </Button>
        </div>
      </div>

      <Card className="bg-muted/30 gap-0 p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-foreground text-sm font-semibold">Current Billing Period</span>
              <StatusBadge variant="outline" className="text-xs font-normal">
                {activePlan.badge}
              </StatusBadge>
            </div>
            <p className="text-muted-foreground text-xs tabular-nums">
              Day 18 of 30 · Current period ends Sep 1, 2026 (12 days remaining)
            </p>
          </div>
          <div className="w-full space-y-1.5 sm:w-72">
            <div className="flex items-center justify-between gap-x-2 text-xs">
              <span className="text-muted-foreground">Cycle Progress</span>
              <span className="text-foreground font-medium tabular-nums">60%</span>
            </div>
            <Progress value={60} className="h-1.5" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {activePlan.metrics.map((metric) => {
          const Icon = metric.icon
          const breached = metric.percent >= thresholdNum
          const barClass = breached
            ? "bg-amber-500"
            : metric.percent < 50
              ? "bg-emerald-500"
              : metric.defaultBarClass

          return (
            <Card key={metric.id} className="flex flex-col justify-between gap-3 py-5">
              <CardHeader className="px-5 pb-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      aria-hidden="true"
                      className="bg-muted text-muted-foreground border-border flex size-8 shrink-0 items-center justify-center rounded-lg border shadow-xs"
                    >
                      <Icon className="size-4" />
                    </div>
                    <CardTitle className="truncate text-sm font-medium">{metric.title}</CardTitle>
                  </div>
                  {breached ? (
                    <StatusBadge variant="warning" className="shrink-0 gap-1 text-xs">
                      <TriangleAlert className="size-3" />
                      <span>Approaching Limit</span>
                    </StatusBadge>
                  ) : (
                    <StatusBadge variant="success" className="shrink-0 text-xs">
                      Healthy
                    </StatusBadge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 px-5">
                <div>
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-xs">
                    <span className="text-foreground text-2xl font-bold tracking-tight tabular-nums">
                      {metric.usedLabel}
                    </span>
                    <span className="text-muted-foreground tabular-nums">{metric.limitLabel}</span>
                  </div>
                  <Progress
                    value={metric.percent}
                    className="h-2"
                    indicatorClassName={barClass}
                  />
                  <div className="mt-1.5 flex items-center justify-between gap-x-2 text-xs">
                    <span className="text-muted-foreground tabular-nums">
                      {metric.percent}% utilized
                    </span>
                    <span
                      className={cn(
                        "tabular-nums",
                        breached
                          ? "font-medium text-amber-600 dark:text-amber-400"
                          : "text-muted-foreground",
                      )}
                    >
                      {metric.remainingLabel}
                    </span>
                  </div>
                </div>
                <div className="border-border/60 border-t pt-2.5 text-xs">
                  <div className="flex items-center justify-between gap-x-2">
                    <span className="text-muted-foreground">Projected at month-end:</span>
                    <span className="text-foreground font-medium tabular-nums">
                      {metric.projectedLabel}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "mt-0.5 text-xs tabular-nums",
                      metric.isOverage
                        ? "font-medium text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground",
                    )}
                  >
                    {metric.projectedNote}
                  </p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="gap-4 py-5">
          <CardHeader className="px-5">
            <div className="flex items-center justify-between gap-x-2">
              <CardTitle>Projected Month-End Cost</CardTitle>
              {activePlan.overagePrice > 0 ? (
                <StatusBadge variant="warning" className="gap-1 text-xs">
                  <TriangleAlert className="size-3" />
                  <span>Overage Projected</span>
                </StatusBadge>
              ) : (
                <StatusBadge variant="success" className="gap-1 text-xs">
                  <ShieldCheck className="size-3" />
                  <span>Within Allowance</span>
                </StatusBadge>
              )}
            </div>
            <CardDescription>
              Estimated cycle total factoring base tier and current consumption trajectory.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5">
            <div className="border-border bg-muted/40 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 rounded-lg border p-4">
              <div>
                <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                  Projected Invoice
                </p>
                <p className="text-foreground text-3xl font-bold tracking-tight tabular-nums">
                  ${projectedTotal.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <span className="text-muted-foreground text-xs">
                  Base Plan:{" "}
                  <strong className="text-foreground font-semibold tabular-nums">
                    ${activePlan.basePrice.toFixed(2)}
                  </strong>
                </span>
                <p
                  className={cn(
                    "text-xs font-semibold tabular-nums",
                    activePlan.overagePrice > 0
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400",
                  )}
                >
                  {activePlan.overagePrice > 0
                    ? `+$${activePlan.overagePrice.toFixed(2)} overage`
                    : "$0.00 overage"}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-x-2">
                <span className="text-foreground">{activePlan.baseName}</span>
                <span className="text-foreground font-medium tabular-nums">
                  ${activePlan.basePrice.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-x-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-foreground">API Requests Overage</span>
                  <StatusBadge variant="outline" className="text-xs font-normal">
                    {activePlan.overageBadge}
                  </StatusBadge>
                </div>
                <span
                  className={cn(
                    "font-medium tabular-nums",
                    activePlan.overagePrice > 0
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-muted-foreground",
                  )}
                >
                  {activePlan.overagePrice > 0
                    ? `+$${activePlan.overagePrice.toFixed(2)}`
                    : "$0.00"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-x-2">
                <span className="text-muted-foreground">Compute Hours (allowance)</span>
                <span className="text-muted-foreground tabular-nums">$0.00</span>
              </div>
              <div className="flex items-center justify-between gap-x-2">
                <span className="text-muted-foreground">Storage &amp; Egress Bandwidth</span>
                <span className="text-muted-foreground tabular-nums">$0.00</span>
              </div>
            </div>

            <Separator />

            <div className="text-muted-foreground flex items-center justify-between gap-x-2 text-xs">
              <span>Next scheduled invoice date</span>
              <span className="text-foreground font-medium tabular-nums">September 1, 2026</span>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-4 py-5">
          <CardHeader className="px-5">
            <CardTitle>Overage Protection &amp; Alerts</CardTitle>
            <CardDescription>
              Configure notifications and automated guardrails before limits are breached.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <label className="text-foreground text-sm leading-none font-medium">
                  Auto-scale Overage Protection
                </label>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  Automatically throttle or scale resources to prevent unexpected billing spikes
                  beyond set allowances.
                </p>
              </div>
              <Switch
                checked={autoScaleProtection}
                onCheckedChange={setAutoScaleProtection}
                aria-label="Toggle auto-scale overage protection"
              />
            </div>

            <Separator />

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <label className="text-foreground text-sm leading-none font-medium">
                  Email Alert Threshold
                </label>
                <p className="text-muted-foreground text-xs">
                  Notify workspace admins when any metric crosses this percentage.
                </p>
              </div>
              <Select value={alertThreshold} onValueChange={setAlertThreshold}>
                <SelectTrigger className="w-full text-xs sm:w-44" aria-label="Email alert threshold">
                  <SelectValue placeholder="Select threshold" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="70">70% of limit</SelectItem>
                  <SelectItem value="80">80% of limit</SelectItem>
                  <SelectItem value="90">90% of limit</SelectItem>
                  <SelectItem value="95">95% of limit</SelectItem>
                  <SelectItem value="100">100% of limit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="bg-muted/40 border-border space-y-1.5 rounded-lg border p-3">
              <div className="flex items-center justify-between gap-x-2 text-xs">
                <span className="text-muted-foreground">Guardrail Status</span>
                <StatusBadge
                  variant={autoScaleProtection ? "success" : "warning"}
                  className="text-[11px]"
                >
                  {autoScaleProtection
                    ? `Active · Alert at ${alertThreshold}%`
                    : "Paused · Uncapped bursts"}
                </StatusBadge>
              </div>
              <div className="flex items-center justify-between gap-x-2 text-xs">
                <span className="text-muted-foreground">Hard Spending Cap</span>
                <span className="text-foreground font-semibold tabular-nums">
                  {activePlan.hardCap}
                </span>
              </div>
              <div className="flex items-center justify-between gap-x-2 text-xs">
                <span className="text-muted-foreground">Recipients</span>
                <span className="text-muted-foreground truncate">billing-alerts@acme.corp</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="gap-4 py-5">
        <CardHeader className="px-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Recent Usage Events</CardTitle>
              <CardDescription>
                High-volume consumption spikes and automated resource scaling events this cycle.
              </CardDescription>
            </div>
            <StatusBadge variant="outline" className="w-fit text-xs font-normal tabular-nums">
              5 events logged
            </StatusBadge>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:px-5 sm:pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Event Description</TableHead>
                  <TableHead className="text-right">Volume</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap tabular-nums">
                      {event.timestamp}
                    </TableCell>
                    <TableCell className="text-foreground text-xs font-medium whitespace-nowrap">
                      {event.service}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {event.description}
                    </TableCell>
                    <TableCell className="text-foreground text-right text-xs font-medium whitespace-nowrap tabular-nums">
                      {event.volume}
                    </TableCell>
                    <TableCell className="text-right">
                      <StatusBadge
                        variant={event.status === "warning" ? "warning" : "success"}
                        className="text-xs"
                      >
                        {event.statusLabel}
                      </StatusBadge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {planDrawerOpen && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]">
          <div className="bg-card text-card-foreground border-border w-full max-w-md rounded-xl border p-5 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">Switch Billing Plan</h2>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  Preview how upgrading affects your current cycle quotas and overage projection.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close plan selector"
                onClick={() => setPlanDrawerOpen(false)}
                className="text-muted-foreground hover:text-foreground rounded-md p-1"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5">
              {(["scale", "enterprise"] as const).map((key) => {
                const selected = plan === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPlan(key)
                      setPlanDrawerOpen(false)
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg border p-3.5 text-left transition-colors",
                      selected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted/50",
                    )}
                  >
                    <div>
                      <div className="text-sm font-semibold">
                        {key === "scale" ? "Scale Plan — $199/mo" : "Enterprise Plan — $499/mo"}
                      </div>
                      <div className="text-muted-foreground mt-0.5 text-xs">
                        {key === "scale"
                          ? "2M API reqs · 1,000 compute hrs · 100 GB vector"
                          : "5M API reqs · 2,500 compute hrs · 250 GB vector"}
                      </div>
                    </div>
                    {selected && <Check className="text-primary size-4 shrink-0" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Demo() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-xl border bg-background">
      <div className="h-full overflow-y-auto p-6">
        <UsageMeteringDashboard />
      </div>
    </div>
  )
}
