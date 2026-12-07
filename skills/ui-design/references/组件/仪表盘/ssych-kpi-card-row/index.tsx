// 来源：https://ssych.com/library/kpi-card-row | 许可证：MIT
// 移植说明：完整保留原作 KpiCardRow / LiveFigure / ScrubLine / popup-host 交互与动效；把展开视图改为框内 absolute（绑定 data-popup-root），补齐 --ssych-chart-up/--ssych-chart-down 变量，并在 560px 迷你应用框内展示暗色原味与多组指标切换 + 重放入场动效。

import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { VariantTabs } from "@/lib/variant-tabs"
import { cn } from "@/lib/utils"
import { KpiCardRow, type KpiItem } from "./kpi-card-row"

type PresetKey = "ai-api" | "saas" | "infra"

const PRESETS: readonly { key: PresetKey; label: string }[] = [
  { key: "ai-api", label: "AI API（原作默认）" },
  { key: "saas", label: "SaaS Revenue" },
  { key: "infra", label: "Edge Inference" },
]

const DATA_BY_PRESET: Record<PresetKey, { labels: string[]; primary: KpiItem[]; secondary: KpiItem[] }> = {
  "ai-api": {
    labels: ["Feb 24", "Mar 3", "Mar 10", "Mar 17", "Mar 24", "Mar 31", "Apr 7", "Apr 14", "Apr 21", "Apr 28"],
    primary: [
      { label: "Requests", format: (v) => `${v.toFixed(1)}M`, data: [1.6, 1.7, 1.75, 1.9, 2.0, 2.1, 2.15, 2.25, 2.35, 2.4] },
      { label: "Accuracy", format: (v) => `${v.toFixed(1)}%`, diff: "points", data: [96.4, 96.8, 96.6, 97.2, 97.5, 97.8, 98.0, 98.1, 98.3, 98.4] },
      { label: "Uptime", format: (v) => `${v.toFixed(2)}%`, diff: "points", data: [99.98, 99.97, 99.98, 99.96, 99.97, 99.95, 99.94, 99.95, 99.93, 99.92] },
    ],
    secondary: [
      { label: "Tokens / s", format: (v) => `${Math.round(v)}k`, data: [410, 428, 442, 468, 490, 512, 520, 548, 570, 594] },
      { label: "p95 TTFT", format: (v) => `${Math.round(v)}ms`, up: true, data: [312, 304, 298, 289, 276, 271, 264, 258, 249, 241] },
      { label: "Cache Hit", format: (v) => `${v.toFixed(1)}%`, diff: "points", data: [61.2, 62.5, 64.0, 65.1, 66.8, 68.4, 69.2, 70.6, 71.9, 73.4] },
    ],
  },
  saas: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"],
    primary: [
      { label: "MRR", format: (v) => `$${v.toFixed(0)}k`, data: [128, 134, 141, 149, 156, 168, 179, 188, 201, 216] },
      { label: "Net Retention", format: (v) => `${v.toFixed(1)}%`, diff: "points", data: [112.4, 113.0, 113.8, 114.2, 115.1, 115.6, 116.2, 116.8, 117.4, 118.2] },
      { label: "Logo Churn", format: (v) => `${v.toFixed(2)}%`, diff: "points", data: [1.85, 1.82, 1.79, 1.76, 1.88, 1.94, 1.98, 2.04, 2.09, 2.14] },
    ],
    secondary: [
      { label: "Active Seats", format: (v) => `${v.toFixed(1)}k`, data: [14.2, 14.9, 15.6, 16.4, 17.1, 18.0, 18.8, 19.6, 20.5, 21.8] },
      { label: "ARPA", format: (v) => `$${Math.round(v)}`, data: [412, 418, 421, 429, 436, 444, 452, 459, 468, 479] },
      { label: "Trial Conv.", format: (v) => `${v.toFixed(1)}%`, diff: "points", data: [18.4, 18.9, 19.2, 19.8, 20.1, 20.7, 21.0, 21.5, 22.1, 22.8] },
    ],
  },
  infra: {
    labels: ["00:00", "02:30", "05:00", "07:30", "10:00", "12:30", "15:00", "17:30", "20:00", "22:30"],
    primary: [
      { label: "GPU Util", format: (v) => `${v.toFixed(1)}%`, diff: "points", data: [72.4, 74.1, 76.8, 79.2, 82.0, 84.6, 86.1, 85.4, 87.8, 89.2] },
      { label: "Cold Starts", format: (v) => `${Math.round(v)}`, data: [48, 44, 41, 39, 36, 33, 31, 28, 26, 24] },
      { label: "Error Rate", format: (v) => `${v.toFixed(2)}%`, diff: "points", data: [0.18, 0.21, 0.19, 0.24, 0.28, 0.26, 0.31, 0.29, 0.34, 0.38] },
    ],
    secondary: [
      { label: "Batch Size", format: (v) => `${v.toFixed(1)}`, data: [18.2, 19.0, 19.8, 20.4, 21.1, 21.9, 22.5, 23.0, 23.6, 24.4] },
      { label: "Queue Depth", format: (v) => `${Math.round(v)}`, data: [14, 16, 15, 19, 22, 20, 24, 21, 18, 15] },
      { label: "Cost / 1M", format: (v) => `$${v.toFixed(2)}`, data: [1.48, 1.45, 1.42, 1.39, 1.36, 1.34, 1.31, 1.29, 1.26, 1.24] },
    ],
  },
}

const STREAM_EVENTS = [
  { time: "14:28:04", region: "us-east-1", model: "gpt-4.1-mini", tokens: "12,480", latency: "218 ms", status: "200 OK" },
  { time: "14:27:51", region: "eu-west-1", model: "claude-sonnet", tokens: "8,912", latency: "312 ms", status: "200 OK" },
  { time: "14:27:39", region: "ap-northeast-1", model: "gemini-2.5-pro", tokens: "16,204", latency: "264 ms", status: "200 OK" },
  { time: "14:27:18", region: "us-west-2", model: "embed-v4-large", tokens: "42,100", latency: "94 ms", status: "200 OK" },
]

export default function Demo() {
  const [preset, setPreset] = useState<PresetKey>("ai-api")
  const [replayKey, setReplayKey] = useState(0)
  const [darkSurface, setDarkSurface] = useState(true)
  const current = DATA_BY_PRESET[preset]

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <VariantTabs items={PRESETS} value={preset} onChange={setPreset} />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkSurface((d) => !d)}
            className="cursor-pointer rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {darkSurface ? "暗色画布（原作风）" : "浅色画布"}
          </button>
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="size-3.5" />
            重放入场动画
          </button>
        </div>
      </div>

      <div
        data-popup-root
        style={
          {
            contain: "layout",
            "--ssych-chart-up": darkSurface ? "#4ade80" : "#16a34a",
            "--ssych-chart-down": darkSurface ? "#f87171" : "#dc2626",
            ...(darkSurface
              ? {
                  "--background": "#0a0a0b",
                  "--foreground": "#f4f4f5",
                  "--border": "rgba(255,255,255,0.09)",
                  "--muted": "#161618",
                  "--muted-foreground": "#a1a1aa",
                }
              : {}),
          } as React.CSSProperties
        }
        className={cn(
          "relative h-[560px] w-full overflow-hidden rounded-xl border bg-background text-foreground transition-colors",
          darkSurface && "dark",
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto px-8 py-6">
          <div className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col gap-6">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  <h2 className="text-sm font-semibold tracking-tight text-foreground">
                    Production Telemetry · KPI Strip
                  </h2>
                </div>
                <p className="mt-1 text-xs text-foreground/45">
                  鼠标沿任意卡片底部微缩面积图水平擦洗可实时回溯历史数值；点击任意卡片可展开带 High/Low 标尺的大视图
                </p>
              </div>
              <span className="rounded-full border border-foreground/10 px-2.5 py-1 text-[11px] text-foreground/60 tabular-nums">
                Window: {current.labels[0]} – {current.labels[current.labels.length - 1]}
              </span>
            </header>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <div className="text-[11px] font-medium uppercase tracking-wider text-foreground/40">
                  Core Metrics · Click to expand
                </div>
                <KpiCardRow
                  key={`${preset}-primary-${replayKey}`}
                  items={current.primary}
                  labels={current.labels}
                  expandable
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-medium uppercase tracking-wider text-foreground/40">
                  Secondary Strip · Scrubbable
                </div>
                <KpiCardRow
                  key={`${preset}-secondary-${replayKey}`}
                  items={current.secondary}
                  labels={current.labels}
                  expandable
                  className="w-full"
                />
              </div>
            </div>

            <div className="mt-auto rounded-[16px] border border-foreground/[0.08] bg-foreground/[0.03] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-foreground/75">
                  Recent Request Stream
                </span>
                <span className="text-[11px] text-foreground/40">
                  Live sample · {PRESETS.find((p) => p.key === preset)?.label}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-foreground/[0.07] text-[11px] text-foreground/40">
                      <th className="pb-2 font-medium">Time</th>
                      <th className="pb-2 font-medium">Region</th>
                      <th className="pb-2 font-medium">Model</th>
                      <th className="pb-2 text-right font-medium">Tokens</th>
                      <th className="pb-2 text-right font-medium">Latency</th>
                      <th className="pb-2 text-right font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STREAM_EVENTS.map((row) => (
                      <tr
                        key={row.time}
                        className="border-b border-foreground/[0.04] last:border-0 text-foreground/75"
                      >
                        <td className="py-2 font-mono text-[11px] text-foreground/45">{row.time}</td>
                        <td className="py-2">{row.region}</td>
                        <td className="py-2 font-mono text-[11px]">{row.model}</td>
                        <td className="py-2 text-right font-mono text-[11px]">{row.tokens}</td>
                        <td className="py-2 text-right font-mono text-[11px]">{row.latency}</td>
                        <td className="py-2 text-right font-mono text-[11px] text-emerald-500">
                          {row.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
