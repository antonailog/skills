// 来源：https://rsms.me/inter/ ｜ 许可证：全套 SIL OFL 1.1（@fontsource-variable/inter@5.3.0、@fontsource-variable/noto-sans-sc@5.3.1、@fontsource-variable/jetbrains-mono@5.3.0）
// 移植说明：自建 1500×560 成套中英字体搭配迷你应用框；离线加载 Inter（含 opsz）+ 思源黑体（Noto Sans SC）+ JetBrains Mono 三款可变字体，仅作用于 Demo 容器内。

import "./fonts";
import { useState } from "react";
import {
  Activity,
  Check,
  Code2,
  Copy,
  FileText,
  KeyRound,
  Layers,
  Plus,
  RotateCcw,
  Terminal,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_SANS = "'Inter Variable', 'Noto Sans SC Variable', sans-serif";
const FONT_EN = "'Inter Variable', sans-serif";
const FONT_ZH = "'Noto Sans SC Variable', sans-serif";
const FONT_MONO = "'JetBrains Mono Variable', monospace";

const CSS_SNIPPET = `:root {
  --font-sans: 'Inter Variable', 'Noto Sans SC Variable', sans-serif;
  --font-mono: 'JetBrains Mono Variable', monospace;
}`;

const VIEWS = [
  { key: "workspace", label: "SaaS 工作台" },
  { key: "docs", label: "文章与文档" },
  { key: "anatomy", label: "三字协同解剖" },
  { key: "playground", label: "实时试打" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];
type NavKey = "gateway" | "logs" | "keys";

interface RouteRow {
  id: string;
  endpoint: string;
  desc: string;
  model: string;
  rpm: string;
  p95: string;
  cost: string;
  status: "Healthy" | "Canary";
  snippet: string;
}

const ROUTES: RouteRow[] = [
  {
    id: "rt-chat",
    endpoint: "/v1/chat/completions",
    desc: "主对话推理路由 · 自动降级与流式输出",
    model: "gemini-3.5-pro",
    rpm: "14,820",
    p95: "184 ms",
    cost: "$1,248.40",
    status: "Healthy",
    snippet: `// 流式推理路由配置（JetBrains Mono）
export const chatRoute = {
  path: "/v1/chat/completions",
  primary: "gemini-3.5-pro",
  fallback: ["claude-4-sonnet"],
  timeoutMs: 12_000,
  retry: (code: number) => code >= 500 || code === 429,
};`,
  },
  {
    id: "rt-embed",
    endpoint: "/v1/embeddings",
    desc: "知识库向量检索 · 批量 256 条并发",
    model: "text-embed-v4",
    rpm: "42,190",
    p95: "028 ms",
    cost: "$312.80",
    status: "Healthy",
    snippet: `// 批量向量化管道配置
export const embedRoute = {
  path: "/v1/embeddings",
  batchSize: 256,
  dimensions: 1536,
  cacheTtl: "24h",
  dedupe: (a: string, b: string) => a !== b,
};`,
  },
  {
    id: "rt-rerank",
    endpoint: "/v1/rerank",
    desc: "多路召回重排 · 灰度分流 15% 流量",
    model: "bge-rerank-v2",
    rpm: "08,640",
    p95: "064 ms",
    cost: "$189.15",
    status: "Canary",
    snippet: `// 灰度分流策略（15% Canary）
export const rerankCanary = {
  path: "/v1/rerank",
  trafficSplit: { stable: 0.85, canary: 0.15 },
  sloP95Ms: 80,
  rollbackOnErrorRate: 0.005,
};`,
  },
  {
    id: "rt-audit",
    endpoint: "/v1/guardrails",
    desc: "内容安全审核 · 低延迟前置拦截",
    model: "shield-fast-2b",
    rpm: "29,410",
    p95: "014 ms",
    cost: "$094.20",
    status: "Healthy",
    snippet: `// 安全审核前置中间件
export const guardRoute = {
  path: "/v1/guardrails",
  mode: "strict",
  maxLatencyMs: 25,
  auditLog: true,
};`,
  },
];

const NAV_ITEMS: { key: NavKey; label: string; en: string; icon: typeof Layers }[] = [
  { key: "gateway", label: "模型网关", en: "Gateway", icon: Layers },
  { key: "logs", label: "调用日志", en: "Logs", icon: Terminal },
  { key: "keys", label: "API 密钥", en: "Keys", icon: KeyRound },
];

const PLAY_PRESETS = [
  {
    label: "AI 产品发布",
    heading: "Inference Gateway v2.4 · 统一多模型推理网关",
    body: "英文与数字自动由 Inter Variable（含 opsz 与 tabular-nums）渲染，中文无缝回退思源黑体（Noto Sans SC Variable），300–800 字重阶梯完全对齐，适合高信息密度的 SaaS 后台与 AI 工作台。",
    code: "const sla = metrics.filter((m) => m.p95 <= 200 && m.errors === 0); // 99.98%",
  },
  {
    label: "接口文档",
    heading: "Quickstart · 三分钟接入实时流式对话接口",
    body: "所有请求均需携带 Bearer Token，建议在生产环境开启自动重试与响应缓存。表格数字 0123456789、金额 ¥4,820.00 与时间戳 2026-11-25 18:09:42 在混排中始终保持纵向整齐。",
    code: 'curl -X POST https://api.acme.dev/v1/chat -H "Authorization: Bearer sk_live_0O1lI"',
  },
];

export default function PairModernSaasDemo() {
  const [view, setView] = useState<ViewKey>("workspace");
  const [nav, setNav] = useState<NavKey>("gateway");
  const [selectedRouteId, setSelectedRouteId] = useState(ROUTES[0].id);
  const [tnum, setTnum] = useState(true);
  const [ligatures, setLigatures] = useState(true);
  const [copied, setCopied] = useState(false);

  // Anatomy & Playground state
  const [weight, setWeight] = useState(600);
  const [playHeading, setPlayHeading] = useState(PLAY_PRESETS[0].heading);
  const [playBody, setPlayBody] = useState(PLAY_PRESETS[0].body);
  const [playCode, setPlayCode] = useState(PLAY_PRESETS[0].code);

  const selectedRoute = ROUTES.find((r) => r.id === selectedRouteId) ?? ROUTES[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(CSS_SNIPPET).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{
        fontFamily: FONT_SANS,
        fontFeatureSettings: tnum ? '"tnum" 1, "cv05" 1' : '"tnum" 0',
      }}
    >
      {/* Top Specimen Header */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-foreground text-[11px] font-bold text-background">
            MS
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xs font-semibold tracking-tight">
              现代极简产品套 · Modern SaaS Triad
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-muted-foreground">
              <span>Inter Variable</span>
              <span>+</span>
              <span>思源黑体</span>
              <span>+</span>
              <span style={{ fontFamily: FONT_MONO }}>JetBrains Mono</span>
            </div>
          </div>

          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="现代极简产品套样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTnum((v) => !v)}
            aria-pressed={tnum}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2 text-[11px] font-medium transition-colors",
              tnum
                ? "border-foreground bg-foreground text-background"
                : "bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            tnum
          </button>
          <button
            type="button"
            onClick={() => setLigatures((v) => !v)}
            aria-pressed={ligatures}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2 text-[11px] font-medium transition-colors",
              ligatures
                ? "border-foreground bg-foreground text-background"
                : "bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            连字
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border bg-background px-2.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            title="复制全套 CSS 变量"
          >
            {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
            <span>{copied ? "已复制变量" : "复制 CSS 栈"}</span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {view === "workspace" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Compact Left App Sidebar */}
            <aside className="flex flex-col justify-between bg-muted/20 p-3 lg:col-span-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1.5">
                  <span className="text-xs font-semibold tracking-tight">Acme AI Cloud</span>
                  <span
                    className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    v2.4
                  </span>
                </div>

                <nav className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = nav === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setNav(item.key)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition-colors",
                          active
                            ? "bg-foreground font-medium text-background"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="size-3.5" />
                          <span>{item.label}</span>
                        </span>
                        <span className={cn("text-[10px]", active ? "text-background/70" : "text-muted-foreground/70")}>
                          {item.en}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="rounded-lg border bg-card p-2.5 text-[11px]">
                <div className="font-medium text-foreground">字体分工</div>
                <ul className="mt-1 space-y-0.5 text-muted-foreground">
                  <li>· 英文/数字：Inter</li>
                  <li>· 中文界面：思源黑体</li>
                  <li style={{ fontFamily: FONT_MONO }} className="text-[10.5px]">
                    · Code: JB Mono
                  </li>
                </ul>
              </div>
            </aside>

            {/* Right Main SaaS Console */}
            <div className="flex flex-col justify-between gap-3 p-4 lg:col-span-10">
              {/* Page Heading + Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">
                      {nav === "gateway" && "模型推理网关 · Inference Gateway"}
                      {nav === "logs" && "实时调用日志 · Streaming Traces"}
                      {nav === "keys" && "工作区密钥管理 · API Keys"}
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      <Activity className="size-3" />
                      99.98% SLA
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    点击下方任意路由行，右侧 JetBrains Mono 配置面板联动切换，直观检验中英混排、等宽数字与代码块协同效果。
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setView("docs")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-3 text-xs font-medium hover:bg-muted"
                  >
                    <FileText className="size-3.5 text-muted-foreground" />
                    查看文档页
                    <kbd
                      className="rounded border bg-muted px-1 py-0.2 text-[10px] text-muted-foreground"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      ⌘K
                    </kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (ROUTES.findIndex((r) => r.id === selectedRouteId) + 1) % ROUTES.length;
                      setSelectedRouteId(ROUTES[nextIdx].id);
                    }}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md bg-foreground px-3 text-xs font-medium text-background hover:opacity-90"
                  >
                    <Plus className="size-3.5" />
                    切换示例路由
                  </button>
                </div>
              </div>

              {/* KPI Strip (Inter tabular-nums + Noto Sans SC labels) */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { zh: "近 24 小时请求量", en: "REQUESTS / 24H", val: "1,482,910", delta: "+12.4%" },
                  { zh: "全局 P95 响应延迟", en: "GLOBAL P95 LATENCY", val: "064.2 ms", delta: "-8.1 ms" },
                  { zh: "本月累计推理消耗", en: "MONTHLY SPEND", val: "$1,844.55", delta: "预算内 62%" },
                ].map((kpi) => (
                  <div key={kpi.en} className="rounded-lg border bg-card px-3.5 py-2.5">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{kpi.zh}</span>
                      <span className="text-[10px] tracking-wider uppercase">{kpi.en}</span>
                    </div>
                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <span className="text-[22px] font-semibold tracking-[-0.025em] text-foreground">
                        {kpi.val}
                      </span>
                      <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {kpi.delta}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Split: Bilingual Data Table + Linked Code Inspector */}
              <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
                {/* Table */}
                <div className="flex flex-col overflow-hidden rounded-lg border bg-card lg:col-span-7">
                  <div className="flex items-center justify-between border-b bg-muted/35 px-3 py-1.5 text-[11px] text-muted-foreground">
                    <span className="font-medium text-foreground">活跃推理路由（点击行联动右侧代码）</span>
                    <span>tnum: {tnum ? "on" : "off"}</span>
                  </div>
                  <div className="overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b bg-muted/20 text-[11px] text-muted-foreground">
                        <tr>
                          <th className="px-3 py-1.5 font-medium">路由与说明</th>
                          <th className="px-2 py-1.5 text-right font-medium">RPM</th>
                          <th className="px-2 py-1.5 text-right font-medium">P95</th>
                          <th className="px-3 py-1.5 text-right font-medium">费用</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {ROUTES.map((row) => {
                          const active = row.id === selectedRoute.id;
                          return (
                            <tr
                              key={row.id}
                              onClick={() => setSelectedRouteId(row.id)}
                              className={cn(
                                "cursor-pointer transition-colors",
                                active ? "bg-muted/70" : "hover:bg-muted/35",
                              )}
                            >
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-1.5">
                                  <code
                                    className="text-[11.5px] font-medium text-foreground"
                                    style={{ fontFamily: FONT_MONO }}
                                  >
                                    {row.endpoint}
                                  </code>
                                  <span
                                    className={cn(
                                      "rounded px-1.5 py-0.2 text-[10px] font-medium",
                                      row.status === "Healthy"
                                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                                        : "bg-amber-500/15 text-amber-800 dark:text-amber-300",
                                    )}
                                  >
                                    {row.status}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-[11px] text-muted-foreground">{row.desc}</div>
                              </td>
                              <td className="px-2 py-2 text-right font-medium">{row.rpm}</td>
                              <td className="px-2 py-2 text-right text-muted-foreground">{row.p95}</td>
                              <td className="px-3 py-2 text-right font-medium">{row.cost}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Linked Code Inspector (JetBrains Mono) */}
                <div className="flex flex-col overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100 lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-3 py-1.5 text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1.5" style={{ fontFamily: FONT_MONO }}>
                      <Code2 className="size-3.5 text-sky-400" />
                      {selectedRoute.model}.ts
                    </span>
                    <span style={{ fontFamily: FONT_MONO }} className="text-[10.5px] text-emerald-400">
                      {selectedRoute.p95}
                    </span>
                  </div>
                  <pre
                    className="flex-1 overflow-auto p-3.5 text-[12px] leading-[1.68] text-zinc-200"
                    style={{
                      fontFamily: FONT_MONO,
                      fontVariantLigatures: ligatures ? "contextual common-ligatures" : "none",
                      fontFeatureSettings: ligatures ? '"liga" 1, "calt" 1' : '"liga" 0, "calt" 0',
                    }}
                  >
                    {selectedRoute.snippet}
                  </pre>
                  <div className="flex items-center justify-between border-t border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-[10.5px] text-zinc-400">
                    <span>内联路由：{selectedRoute.endpoint}</span>
                    <span style={{ fontFamily: FONT_MONO }}>JetBrains Mono</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "docs" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <article className="space-y-3.5 p-6 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="rounded bg-muted px-2 py-0.5 font-medium text-foreground">Design System · 排版规范</span>
                <span>更新于 2026-11-25</span>
              </div>

              <h1 className="text-[28px] leading-[1.24] font-bold tracking-[-0.025em] text-foreground">
                为什么现代 SaaS 与 AI 工作台都偏爱这套三字组合？
              </h1>

              <p className="text-[14.5px] leading-[1.78] text-foreground/85">
                在高频切换中英文、数字指标和代码片段的产品界面里，单一字体往往顾此失彼：纯西文字体缺中文，纯中文字体里的拉丁数字又常显得偏窄或缺少{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 text-[12.5px]" style={{ fontFamily: FONT_MONO }}>
                  tabular-nums
                </code>{" "}
                与光学尺寸特性。将 <strong className="font-semibold text-foreground">Inter Variable</strong> 置于字体栈首位，
                <strong className="font-semibold text-foreground">思源黑体</strong> 紧随其后接管全部汉字，再由{" "}
                <strong className="font-semibold text-foreground">JetBrains Mono</strong> 专职代码、端点与快捷键，即可在 11px 到 48px 全尺度实现冷静利落的视觉秩序。
              </p>

              <div className="rounded-lg border bg-muted/35 p-3.5 text-[13px] leading-[1.7]">
                <div className="font-semibold text-foreground">数字与标点协同实测</div>
                <div className="mt-1 text-muted-foreground">
                  版本 v2.4.18 · 吞吐量 1,482,910 req/s · 延迟 18.4 ms · 费用 ¥12,840.00 / $1,844.55 · 「工作台」《接口指南》——“零违和中英混排”
                </div>
              </div>
            </article>

            <div className="flex flex-col justify-between gap-3 p-5 lg:col-span-5">
              <div className="overflow-hidden rounded-lg border bg-zinc-950 text-zinc-100">
                <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-3 py-2 text-[11px] text-zinc-400">
                  <span style={{ fontFamily: FONT_MONO }}>tokens.css</span>
                  <span>三款均为可变字体</span>
                </div>
                <pre
                  className="overflow-x-auto p-3.5 text-[12px] leading-[1.7]"
                  style={{
                    fontFamily: FONT_MONO,
                    fontVariantLigatures: ligatures ? "contextual common-ligatures" : "none",
                  }}
                >
{`:root {
  --font-sans: 'Inter Variable',
    'Noto Sans SC Variable', sans-serif;
  --font-mono: 'JetBrains Mono Variable',
    monospace;
}

.metric { font-variant-numeric: tabular-nums; }`}
                </pre>
              </div>

              <div className="rounded-lg border bg-card p-3.5 text-xs space-y-2">
                <div className="font-semibold text-foreground">推荐字重配比（300–800 全对齐）</div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { w: 400, role: "正文 / 表单" },
                    { w: 500, role: "导航 / 按钮" },
                    { w: 600, role: "标题 / 指标" },
                  ].map((item) => (
                    <div key={item.w} className="rounded border bg-muted/30 p-2">
                      <div className="text-sm text-foreground" style={{ fontWeight: item.w }}>
                        中文 Aa {item.w}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-muted-foreground">{item.role}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "anatomy" && (
          <div className="flex h-full flex-col justify-between gap-3.5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3.5 py-2 text-xs">
              <span className="font-semibold text-foreground">三字体独立解剖与统一字重联动</span>
              <label className="flex items-center gap-2 text-muted-foreground">
                <span>联动字重</span>
                <input
                  type="range"
                  min={300}
                  max={800}
                  step={100}
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="h-1.5 w-24 cursor-pointer accent-foreground"
                />
                <span className="w-8 font-semibold text-foreground tabular-nums">{weight}</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-lg border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">1. 英文与数字 · Inter</span>
                  <span>opsz + tnum</span>
                </div>
                <div className="text-[24px] tracking-tight" style={{ fontFamily: FONT_EN, fontWeight: weight }}>
                  Analytics 012345
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground" style={{ fontFamily: FONT_EN }}>
                  High x-height neo-grotesque for crisp headings, buttons, and tabular dashboard metrics.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">2. 中文界面 · 思源黑体</span>
                  <span>100–900 可变</span>
                </div>
                <div className="text-[24px] tracking-tight" style={{ fontFamily: FONT_ZH, fontWeight: weight }}>
                  高密工作台界面
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground" style={{ fontFamily: FONT_ZH }}>
                  Google 与 Adobe 联合开源，跨平台渲染一致，字库覆盖极全，与 Inter 中宫比例无缝衔接。
                </p>
              </div>

              <div className="rounded-lg border bg-card p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">3. 代码与徽标 · JB Mono</span>
                  <span>138+ 连字</span>
                </div>
                <div
                  className="text-[21px]"
                  style={{
                    fontFamily: FONT_MONO,
                    fontWeight: weight,
                    fontVariantLigatures: ligatures ? "contextual common-ligatures" : "none",
                  }}
                >
                  () =&gt; ok !== 0
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground" style={{ fontFamily: FONT_MONO }}>
                  0O 1lI clear distinction for API routes, JSON logs, and keyboard shortcuts.
                </p>
              </div>
            </div>

            {/* Unified Scale Ladder */}
            <div className="divide-y rounded-lg border bg-card">
              {[
                { label: "H1 · 26px", size: 26, w: 700, text: "统一排版阶梯 · Unified Bilingual Type Scale" },
                { label: "Body · 14px", size: 14, w: 400, text: "中英文混排正文：在 14px 字号下维持均匀灰度与清爽可读性，支持 2026-11-25 18:09 与 $2,480.00 对齐。" },
                { label: "Code · 12.5px", size: 12.5, w: 500, mono: true, text: "POST /v1/chat/completions  ->  200 OK  (18.4ms)  // JetBrains Mono" },
              ].map((row) => (
                <div key={row.label} className="flex items-baseline gap-4 px-4 py-2.5">
                  <span className="w-24 shrink-0 text-[11px] text-muted-foreground">{row.label}</span>
                  <div
                    className="min-w-0 flex-1 truncate text-foreground"
                    style={{
                      fontFamily: row.mono ? FONT_MONO : FONT_SANS,
                      fontSize: `${row.size}px`,
                      fontWeight: row.w,
                    }}
                  >
                    {row.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "playground" && (
          <div className="flex h-full flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3.5 py-2 text-xs">
              <div className="flex items-center gap-1.5">
                {PLAY_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setPlayHeading(p.heading);
                      setPlayBody(p.body);
                      setPlayCode(p.code);
                    }}
                    className="cursor-pointer rounded-md border bg-background px-2.5 py-1 text-xs hover:bg-muted"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>标题字重</span>
                  <input
                    type="range"
                    min={300}
                    max={800}
                    step={100}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-foreground"
                  />
                  <span className="w-7 text-foreground tabular-nums">{weight}</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setPlayHeading(PLAY_PRESETS[0].heading);
                    setPlayBody(PLAY_PRESETS[0].body);
                    setPlayCode(PLAY_PRESETS[0].code);
                    setWeight(600);
                  }}
                  title="重置"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border bg-background text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl border bg-card p-5">
              <div>
                <div className="mb-1 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                  Heading · Inter Variable + 思源黑体（wght {weight}）
                </div>
                <input
                  type="text"
                  aria-label="编辑标题"
                  value={playHeading}
                  onChange={(e) => setPlayHeading(e.target.value)}
                  className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-[24px] tracking-[-0.02em] text-foreground outline-none hover:border-border focus:border-ring"
                  style={{ fontWeight: weight }}
                />
              </div>

              <div className="flex min-h-0 flex-1 flex-col">
                <div className="mb-1 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                  Body · 14.5px / 1.75
                </div>
                <textarea
                  aria-label="编辑正文"
                  value={playBody}
                  onChange={(e) => setPlayBody(e.target.value)}
                  className="min-h-0 flex-1 resize-none rounded-md border bg-muted/20 p-3 text-[14.5px] leading-[1.75] text-foreground/90 outline-none focus:border-ring"
                />
              </div>

              <div>
                <div className="mb-1 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
                  Code · JetBrains Mono Variable
                </div>
                <input
                  type="text"
                  aria-label="编辑代码"
                  value={playCode}
                  onChange={(e) => setPlayCode(e.target.value)}
                  className="w-full rounded-md border bg-zinc-950 px-3 py-2.5 text-[13px] text-zinc-100 outline-none focus:border-sky-500"
                  style={{
                    fontFamily: FONT_MONO,
                    fontVariantLigatures: ligatures ? "contextual common-ligatures" : "none",
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
