// 来源：https://github.com/IBM/plex | 许可证：SIL OFL 1.1（@ibm/plex-sans-sc）
// IBM Plex Sans SC 交互式样张卡：展示 400/500/600/700 四档工程黑体字重、字号阶梯、数字标点、技术文档与 B 端数据控制台实景。

import "./fonts";
import { useState } from "react";
import { Activity, Check, Copy, Database, Layers, RotateCcw, Terminal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_FAMILY = "'IBM Plex Sans SC', sans-serif";

const TABS = [
  { key: "overview", label: "综合样张" },
  { key: "weights", label: "四档字重与字阶" },
  { key: "console", label: "B 端控制台" },
  { key: "playground", label: "实时试打" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const WEIGHT_OPTIONS = [
  { value: 400, label: "Regular", zh: "常规正文", desc: "长文档、表单输入与数据单元格" },
  { value: 500, label: "Medium", zh: "中等强调", desc: "导航项、表头、按钮与状态标签" },
  { value: 600, label: "SemiBold", zh: "半粗标题", desc: "卡片标题、分组标题与关键指标" },
  { value: 700, label: "Bold", zh: "粗体展示", desc: "页面主标题、KPI 大数字与强提示" },
] as const;

type PlexWeight = (typeof WEIGHT_OPTIONS)[number]["value"];

const CLUSTER_METRICS = [
  { id: "cn-east-01", region: "华东 · 上海集群", latency: "12.4 ms", qps: "48,920", uptime: "99.99%", status: "健康" },
  { id: "cn-north-02", region: "华北 · 北京集群", latency: "18.7 ms", qps: "31,405", uptime: "99.96%", status: "健康" },
  { id: "ap-sg-03", region: "亚太 · 新加坡节点", latency: "41.2 ms", qps: "19,830", uptime: "99.82%", status: "扩容中" },
  { id: "eu-fra-04", region: "欧洲 · 法兰克福", latency: "63.9 ms", qps: "12,110", uptime: "99.91%", status: "健康" },
];

const NAV_ITEMS = [
  { key: "overview", label: "集群总览", icon: Activity },
  { key: "storage", label: "存储节点", icon: Database },
  { key: "topology", label: "服务拓扑", icon: Layers },
  { key: "logs", label: "审计日志", icon: Terminal },
] as const;

const PRESETS = [
  {
    label: "技术架构文案",
    text: "IBM Plex Sans SC 将工程秩序感与人文转折结合：竖笔挺拔、折角利落，在 B 端数据后台、API 文档与高密度表格中保持极佳的扫描效率。",
  },
  {
    label: "数据与时间戳",
    text: "2026-11-25 14:32:08 UTC+8 | 请求吞吐 48,920 QPS | P99 延迟 12.4ms | 月度账单 ¥1,284,900.00（环比 -4.2%）。",
  },
  {
    label: "中英接口说明",
    text: "通过 @ibm/plex-sans-sc 按需引入 Regular / Medium / SemiBold / Bold 四档 split woff2 切片，确保中文与英文 IBM Plex 体系字面重心自然对齐。",
  },
];

export default function FontIbmPlexSansScDemo() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [selectedWeight, setSelectedWeight] = useState<PlexWeight>(600);
  const [copied, setCopied] = useState(false);

  // Console state
  const [activeNav, setActiveNav] = useState<(typeof NAV_ITEMS)[number]["key"]>("overview");
  const [onlyHealthy, setOnlyHealthy] = useState(false);

  // Playground state
  const [sampleText, setSampleText] = useState(PRESETS[0].text);
  const [playWeight, setPlayWeight] = useState<PlexWeight>(500);
  const [playSize, setPlaySize] = useState(22);
  const [playTracking, setPlayTracking] = useState(0);
  const [playLeading, setPlayLeading] = useState(1.65);

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${FONT_FAMILY};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const rows = onlyHealthy
    ? CLUSTER_METRICS.filter((m) => m.status === "健康")
    : CLUSTER_METRICS;

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="text-sm font-semibold tracking-tight text-foreground"
            style={{ fontFamily: FONT_FAMILY }}
          >
            IBM Plex Sans SC
          </span>
          <span className="hidden rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-700 sm:inline-flex dark:text-blue-300">
            400 / 500 / 600 / 700 · Hinted Split
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            title="复制 CSS font-family"
          >
            <span className="max-w-[180px] truncate">{FONT_FAMILY}</span>
            {copied ? (
              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3" />
            )}
          </button>
        </div>

        <VariantTabs items={TABS} value={tab} onChange={setTab} ariaLabel="IBM Plex Sans SC 样张视图" />
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto" style={{ fontFamily: FONT_FAMILY }}>
        {tab === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Engineering Headline + Paragraph + Weight Switcher */}
            <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-block size-2 bg-blue-600 dark:bg-blue-400" />
                    <span>IBM Carbon 体系官方开源简体中文黑体 · SIL OFL 1.1</span>
                  </div>
                  <div className="inline-flex rounded-md border bg-muted/40 p-0.5">
                    {WEIGHT_OPTIONS.map((w) => (
                      <button
                        key={w.value}
                        type="button"
                        onClick={() => setSelectedWeight(w.value)}
                        className={cn(
                          "cursor-pointer rounded px-2 py-0.5 font-mono text-[11px] transition-colors",
                          selectedWeight === w.value
                            ? "bg-blue-600 font-semibold text-white"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {w.value}
                      </button>
                    ))}
                  </div>
                </div>

                <h1
                  className="text-[32px] leading-[1.2] tracking-[-0.015em] text-foreground sm:text-[38px]"
                  style={{ fontWeight: selectedWeight }}
                >
                  精密挺拔的企业级工程黑体
                  <span
                    className="mt-1 block text-[20px] text-muted-foreground sm:text-[24px]"
                    style={{ fontWeight: 400 }}
                  >
                    Engineered Precision Meets Humanist Warmth
                  </span>
                </h1>

                <p className="max-w-[60ch] text-[14.5px] leading-[1.78] font-normal text-foreground/85">
                  IBM Plex Sans SC 的笔画骨架干净利落，在折笔与收锋处保留细微人文弧度，避免了机械黑体的生硬感。
                  它与英文 IBM Plex 体系共享视觉重心，在
                  <span className="font-semibold text-foreground">企业级后台、云控制台、指标报表与技术文档</span>
                  中表现格外克制且有秩序感。
                </p>
              </div>

              {/* 4-weight tactile grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {WEIGHT_OPTIONS.map((w) => (
                  <button
                    key={w.value}
                    type="button"
                    onClick={() => setSelectedWeight(w.value)}
                    className={cn(
                      "cursor-pointer rounded-lg border p-2.5 text-left transition-colors",
                      selectedWeight === w.value
                        ? "border-blue-600 bg-blue-600/8 dark:border-blue-400 dark:bg-blue-500/12"
                        : "bg-card hover:bg-muted/40",
                    )}
                  >
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span className="font-mono">{w.value}</span>
                      <span>{w.label}</span>
                    </div>
                    <div className="mt-1 text-base text-foreground" style={{ fontWeight: w.value }}>
                      工程秩序 Aa
                    </div>
                  </button>
                ))}
              </div>

              {/* Numerals & Punctuation Bar */}
              <div className="rounded-lg border bg-muted/25 px-3.5 py-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[17px] font-medium tracking-wide text-foreground tabular-nums">
                    0123456789 · ¥1,284,900.00 · 99.98%
                  </span>
                  <span className="text-xs text-muted-foreground">
                    2026-11-25 14:32:08 UTC+8
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  标点与符号：《技术白皮书》「节点状态」【SLA】！？：；——…（P99 ≤ 15ms）
                </div>
              </div>
            </div>

            {/* Right: Enterprise Data + Technical Doc + Code Snippet */}
            <div className="flex flex-col justify-between gap-3.5 bg-muted/15 p-5 lg:col-span-5">
              <div className="space-y-3">
                {/* Mini Toolbar & Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <span className="inline-block size-2 rounded-full bg-emerald-500" />
                    多区域计算集群监控
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setOnlyHealthy((v) => !v)}
                      className={cn(
                        "cursor-pointer rounded border px-2 py-1 text-[11px] font-medium transition-colors",
                        onlyHealthy
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "bg-card text-foreground hover:bg-muted",
                      )}
                    >
                      {onlyHealthy ? "仅看健康" : "全部节点"}
                    </button>
                    <button
                      type="button"
                      className="cursor-pointer rounded bg-foreground px-2.5 py-1 text-[11px] font-medium text-background hover:opacity-90"
                    >
                      新建部署
                    </button>
                  </div>
                </div>

                {/* Dense Table */}
                <div className="overflow-hidden rounded-lg border bg-card">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/45 text-[11px] font-medium text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2">区域节点</th>
                        <th className="px-2 py-2 text-right">P99 延迟</th>
                        <th className="px-2 py-2 text-right">QPS</th>
                        <th className="px-3 py-2 text-right">状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {rows.slice(0, 3).map((item) => (
                        <tr key={item.id} className="hover:bg-muted/25">
                          <td className="px-3 py-2">
                            <div className="font-medium text-foreground">{item.region}</div>
                            <div className="font-mono text-[10px] text-muted-foreground">{item.id}</div>
                          </td>
                          <td className="px-2 py-2 text-right font-mono text-[11px] tabular-nums">
                            {item.latency}
                          </td>
                          <td className="px-2 py-2 text-right font-mono text-[11px] tabular-nums">
                            {item.qps}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <span
                              className={cn(
                                "inline-flex rounded px-1.5 py-0.5 text-[10px] font-medium",
                                item.status === "健康"
                                  ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                                  : "bg-blue-500/15 text-blue-700 dark:text-blue-300",
                              )}
                            >
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Technical Callout */}
                <div className="rounded-lg border border-blue-500/25 bg-blue-500/5 px-3 py-2 text-xs leading-relaxed text-foreground/85">
                  <span className="font-semibold text-blue-700 dark:text-blue-300">切片说明：</span>
                  已载入 <code className="font-mono text-[11px]">fonts/split/woff2/hinted/</code>{" "}
                  四档分片，屏幕 hinting 针对小字号横竖笔画做了对齐优化。
                </div>
              </div>

              {/* Code Block */}
              <div className="rounded-lg border bg-neutral-950 p-3 text-neutral-100 dark:bg-neutral-900">
                <div className="mb-1 flex items-center justify-between text-[10px] text-neutral-400">
                  <span>API 响应结构与中文注释</span>
                  <span className="font-mono">GET /v2/clusters</span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-neutral-200">
                  <code>{`{
  "cluster": "cn-east-01",   // 华东主节点
  "p99_ms": 12.4,            // 正常阈值 < 20ms
  "font": "IBM Plex Sans SC"
}`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "weights" && (
          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
            {/* Four Weights Detailed Comparison */}
            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  已载入四档常用 UI 字重（Hinted Split）
                </h2>
                <span className="font-mono text-[11px] text-muted-foreground">400 / 500 / 600 / 700</span>
              </div>
              <div className="space-y-2.5">
                {WEIGHT_OPTIONS.map((w) => (
                  <div key={w.value} className="rounded-lg border bg-card p-3.5">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-300">
                        {w.value} {w.label} · {w.zh}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{w.desc}</span>
                    </div>
                    <div className="text-[20px] leading-snug text-foreground" style={{ fontWeight: w.value }}>
                      分布式观测平台 · Enterprise Design System 2026
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground" style={{ fontWeight: w.value }}>
                      数字与符号：0123456789 · ¥84,210.00 · 99.95% · 《接口规范》「已验证」
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Size Ramp */}
            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between border-b pb-2">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  字号阶梯与高密度可读性
                </h2>
                <span className="text-[11px] text-muted-foreground">12px → 36px</span>
              </div>
              <div className="space-y-3 rounded-lg border bg-card p-4">
                {[
                  { px: 36, w: 700, tag: "36px · 700", text: "清晰克制的系统级字体" },
                  { px: 24, w: 600, tag: "24px · 600", text: "云原生控制台与可观测指标平台" },
                  { px: 18, w: 500, tag: "18px · 500", text: "Section 2.4：服务网格流量切分与熔断策略" },
                  { px: 15, w: 400, tag: "15px · 400", text: "在长篇技术规格书里，IBM Plex Sans SC 的字间距与字怀比例能够有效降低持续阅读疲劳。" },
                  { px: 13, w: 500, tag: "13px · 500", text: "主按钮 / 筛选标签 / 表格列头：响应时间 12.4ms · 吞吐 48,920/s" },
                  { px: 12, w: 400, tag: "12px · 400", text: "辅助说明：如需 100/200/300/450 字重，可按同路径追加导入 @ibm/plex-sans-sc 切片。" },
                ].map((s) => (
                  <div key={s.tag} className="space-y-0.5">
                    <div className="font-mono text-[10px] text-muted-foreground">{s.tag}</div>
                    <div className="leading-snug text-foreground" style={{ fontSize: s.px, fontWeight: s.w }}>
                      {s.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "console" && (
          <div className="flex h-full min-h-[460px]">
            {/* Mini Enterprise Sidebar */}
            <aside className="hidden w-48 shrink-0 flex-col justify-between border-r bg-muted/20 p-3 sm:flex">
              <div className="space-y-1">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Plex Cloud 控制台
                </div>
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveNav(item.key)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors",
                        active
                          ? "bg-blue-600 font-medium text-white"
                          : "font-normal text-foreground/80 hover:bg-muted",
                      )}
                    >
                      <Icon className="size-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <div className="rounded-md border bg-card p-2.5 text-[11px]">
                <div className="font-medium text-foreground">生产环境 · v4.8</div>
                <div className="mt-0.5 text-muted-foreground">SLA 99.99% 已达标</div>
              </div>
            </aside>

            {/* Main Console Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] text-muted-foreground">
                    基础设施 / 区域集群 / {NAV_ITEMS.find((n) => n.key === activeNav)?.label}
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight text-foreground">
                    生产集群实时状态与技术文档
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlyHealthy((v) => !v)}
                    className="cursor-pointer rounded-md border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    {onlyHealthy ? "显示全部 4 项" : "仅看健康节点"}
                  </button>
                  <button
                    type="button"
                    className="cursor-pointer rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    触发滚动发布
                  </button>
                </div>
              </div>

              {/* KPI Row */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "实时总吞吐", value: "112,265", unit: "req/s" },
                  { label: "全局中位延迟", value: "14.8", unit: "ms" },
                  { label: "月度可用性", value: "99.97%", unit: "目标 99.95%" },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-lg border bg-card px-3.5 py-2.5">
                    <div className="text-[11px] font-medium text-muted-foreground">{kpi.label}</div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-xl font-bold text-foreground tabular-nums">{kpi.value}</span>
                      <span className="text-[11px] text-muted-foreground">{kpi.unit}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Full Table */}
              <div className="overflow-hidden rounded-lg border bg-card">
                <table className="w-full text-left text-xs">
                  <thead className="border-b bg-muted/45 text-[11px] font-semibold text-muted-foreground">
                    <tr>
                      <th className="px-3.5 py-2">节点标识</th>
                      <th className="px-3 py-2">所在区域</th>
                      <th className="px-3 py-2 text-right">P99 延迟</th>
                      <th className="px-3 py-2 text-right">吞吐 QPS</th>
                      <th className="px-3 py-2 text-right">可用率</th>
                      <th className="px-3.5 py-2 text-right">状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {rows.map((r) => (
                      <tr key={r.id} className="hover:bg-muted/25">
                        <td className="px-3.5 py-2 font-mono font-medium text-foreground">{r.id}</td>
                        <td className="px-3 py-2 font-medium text-foreground">{r.region}</td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">{r.latency}</td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">{r.qps}</td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">{r.uptime}</td>
                        <td className="px-3.5 py-2 text-right">
                          <span
                            className={cn(
                              "inline-flex rounded px-1.5 py-0.5 text-[11px] font-medium",
                              r.status === "健康"
                                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                                : "bg-blue-500/15 text-blue-700 dark:text-blue-300",
                            )}
                          >
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === "playground" && (
          <div className="flex h-full flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-muted/25 px-4 py-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">字重</span>
                <div className="inline-flex rounded-md border bg-background p-0.5">
                  {WEIGHT_OPTIONS.map((w) => (
                    <button
                      key={w.value}
                      type="button"
                      onClick={() => setPlayWeight(w.value)}
                      className={cn(
                        "cursor-pointer rounded px-2 py-0.5 font-mono text-[11px] transition-colors",
                        playWeight === w.value
                          ? "bg-blue-600 font-semibold text-white"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {w.value}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字号</span>
                <input
                  type="range"
                  min={12}
                  max={52}
                  value={playSize}
                  onChange={(e) => setPlaySize(Number(e.target.value))}
                  className="w-24 cursor-pointer accent-blue-600"
                />
                <span className="w-10 font-mono tabular-nums">{playSize}px</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字距</span>
                <input
                  type="range"
                  min={-0.03}
                  max={0.14}
                  step={0.01}
                  value={playTracking}
                  onChange={(e) => setPlayTracking(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-blue-600"
                />
                <span className="w-12 font-mono tabular-nums">{playTracking.toFixed(2)}em</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">行高</span>
                <input
                  type="range"
                  min={1.15}
                  max={2.1}
                  step={0.05}
                  value={playLeading}
                  onChange={(e) => setPlayLeading(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-blue-600"
                />
                <span className="w-9 font-mono tabular-nums">{playLeading.toFixed(2)}</span>
              </label>

              <div className="ml-auto flex flex-wrap items-center gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setSampleText(p.text)}
                    className="cursor-pointer rounded-md border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setPlayWeight(500);
                    setPlaySize(22);
                    setPlayTracking(0);
                    setPlayLeading(1.65);
                    setSampleText(PRESETS[0].text);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3" />
                  重置
                </button>
              </div>
            </div>

            <textarea
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              aria-label="IBM Plex Sans SC 试打输入框"
              className="min-h-0 flex-1 resize-none rounded-xl border bg-card p-5 text-foreground outline-none focus:border-blue-600/50"
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: playWeight,
                fontSize: `${playSize}px`,
                letterSpacing: `${playTracking}em`,
                lineHeight: playLeading,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
