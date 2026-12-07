// 来源：https://vercel.com/font ｜ 许可证：SIL OFL 1.1（@fontsource-variable/geist-mono@5.3.0）
// 移植说明：自建 1500×560 字体样张迷你应用框；通过 @fontsource-variable/geist-mono 离线加载 100–900 可变正体与斜体，完整覆盖代码块、瑞士极简仪表盘 KPI 指标、Kbd 快捷键与表格数字对齐。

import "./fonts";
import { useState } from "react";
import { Activity, ArrowUpRight, Check, Copy, Cpu, RotateCcw, Terminal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_MONO = "'Geist Mono Variable', monospace";

const VIEWS = [
  { key: "overview", label: "综合样张" },
  { key: "dashboard", label: "仪表盘与控件" },
  { key: "scale", label: "字重与阶梯" },
  { key: "playground", label: "实时试打" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

const SCALE_STEPS = [
  { label: "KPI Hero · 38px", size: 38, weight: 600, text: "99.982%  ·  14.2ms" },
  { label: "Heading · 24px", size: 24, weight: 600, text: "Swiss Precision for Code & Telemetry" },
  { label: "Subhead · 17px", size: 17, weight: 500, text: "瑞士极简几何等宽 · 版本号与时间戳" },
  { label: "Code · 13.5px", size: 13.5, weight: 400, text: "export const edge = { region: 'hnd1', budgetMs: 25, version: 'v2.14.0' };" },
  { label: "Micro · 11px", size: 11, weight: 500, text: "DEPLOYED 2026-11-25T18:09:42Z · SHA 8F3A2C1 · PROD READY" },
];

const DEPLOYMENTS = [
  { id: "dpl_8f3a2c", env: "prod", region: "iad1", status: "READY", latency: "12.4ms", commit: "feat: edge cache", time: "2m ago" },
  { id: "dpl_4b91e0", env: "prod", region: "hnd1", status: "READY", latency: "16.8ms", commit: "fix: stream chunk", time: "19m ago" },
  { id: "dpl_9c02d7", env: "preview", region: "sfo1", status: "READY", latency: "14.1ms", commit: "chore: token audit", time: "41m ago" },
  { id: "dpl_1e77f4", env: "preview", region: "fra1", status: "BUILT", latency: "21.0ms", commit: "ui: mono kpi card", time: "1h ago" },
] as const;

const PLAY_PRESETS = [
  {
    label: "KPI 与时间戳",
    text: "UPTIME 99.982% · P99 14.2ms · REQ/S 48,920\n2026-11-25T18:09:42.018Z · BUILD #4092 · v2.14.0-rc.3",
  },
  {
    label: "代码与快捷键",
    text: "const config = { runtime: 'edge', regions: ['iad1', 'sfo1', 'hnd1'] };\n// 瑞士极简等宽：⌘K 搜索 · ⇧⌘P 命令面板 · ⌥⏎ 执行",
  },
  {
    label: "中英对照数字",
    text: "Geist Mono 专为现代开发者产品、数据仪表盘与技术徽标打磨。\n0123456789 · ¥12,840.00 · $4,910.25 · €890.50 · 0O 1lI",
  },
];

export default function FontGeistMonoDemo() {
  const [view, setView] = useState<ViewKey>("overview");
  const [weight, setWeight] = useState(500);
  const [italic, setItalic] = useState(false);
  const [envFilter, setEnvFilter] = useState<"all" | "prod" | "preview">("all");
  const [copied, setCopied] = useState(false);

  // Playground state
  const [sampleText, setSampleText] = useState(PLAY_PRESETS[0].text);
  const [playSize, setPlaySize] = useState(19);
  const [playTracking, setPlayTracking] = useState(-0.01);

  const filteredDeployments =
    envFilter === "all" ? DEPLOYMENTS : DEPLOYMENTS.filter((d) => d.env === envFilter);

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${FONT_MONO};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{ fontFamily: FONT_MONO }}
    >
      {/* Top Specimen Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-foreground text-[11px] font-bold text-background">
            ▲
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate text-xs font-semibold">Geist Mono Variable</div>
            <div className="text-[11px] text-muted-foreground">wght 100–900 · Vercel Swiss Mono · SIL OFL</div>
          </div>

          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Geist Mono 样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setItalic((v) => !v)}
            aria-pressed={italic}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-xs font-medium transition-colors",
              italic
                ? "border-foreground bg-foreground text-background"
                : "bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="italic">Italic</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border bg-background px-2.5 text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            title="复制 CSS font-family"
          >
            {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
            <span>{copied ? "已复制" : "font-family"}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {view === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Swiss Hero + KPI Strip + Kbd & Badges */}
            <div className="flex flex-col justify-between gap-3.5 p-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="rounded border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-foreground">
                    SWISS UI MONOSPACE · 100–900
                  </span>
                  <label className="flex items-center gap-2">
                    <span>字重</span>
                    <input
                      type="range"
                      min={100}
                      max={900}
                      step={50}
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="h-1.5 w-24 cursor-pointer accent-foreground"
                    />
                    <span className="w-8 font-semibold text-foreground tabular-nums">{weight}</span>
                  </label>
                </div>

                <div
                  className="text-[30px] leading-[1.18] tracking-[-0.03em] text-foreground sm:text-[34px]"
                  style={{ fontWeight: weight, fontStyle: italic ? "italic" : "normal" }}
                >
                  PRECISION IN EVERY GLYPH
                  <div className="mt-1 text-[16px] tracking-normal text-muted-foreground" style={{ fontWeight: 400 }}>
                    瑞士极简几何等宽 · 仪表盘数字、版本号与快捷键首选
                  </div>
                </div>

                <p className="text-[13px] leading-[1.68] text-foreground/85">
                  Geist Mono 与 Geist 无衬线共享瑞士网格基因和视觉基线。相较传统 IDE 字体，它收口更锐利干练，不仅胜任代码块，更适合用作 SaaS 顶栏状态徽标、大号 KPI 指标、时间戳与{" "}
                  <kbd
                    className="rounded border bg-muted px-1.5 py-0.5 text-[11px] font-semibold"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    ⌘K
                  </kbd>{" "}
                  快捷键胶囊。
                </p>
              </div>

              {/* Swiss KPI Strip + Kbd & Numerals */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "EDGE P99", val: "14.2ms", sub: "-2.1ms vs 7d" },
                    { label: "AVAILABILITY", val: "99.98%", sub: "30d SLA OK" },
                    { label: "RELEASE", val: "v2.14.0", sub: "SHA 8f3a2c1" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-lg border bg-card px-3 py-2.5">
                      <div className="text-[10px] tracking-wider text-muted-foreground">{kpi.label}</div>
                      <div
                        className="mt-0.5 text-[21px] leading-tight tracking-tight text-foreground"
                        style={{ fontWeight: weight }}
                      >
                        {kpi.val}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-muted-foreground">{kpi.sub}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3.5 py-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                      ● PROD
                    </span>
                    <span className="rounded border bg-background px-1.5 py-0.5 text-[10.5px]">2026-11-25T18:09Z</span>
                    <kbd className="rounded border bg-background px-1.5 py-0.5 text-[10.5px] shadow-2xs" style={{ fontFamily: FONT_MONO }}>⌘K</kbd>
                    <kbd className="rounded border bg-background px-1.5 py-0.5 text-[10.5px] shadow-2xs" style={{ fontFamily: FONT_MONO }}>⇧⌘P</kbd>
                    <kbd className="rounded border bg-background px-1.5 py-0.5 text-[10.5px] shadow-2xs" style={{ fontFamily: FONT_MONO }}>⌥⏎</kbd>
                  </div>
                  <span className="text-[11px] text-muted-foreground">0123456789 · $9,420.00</span>
                </div>
              </div>
            </div>

            {/* Right: Deployment Card, Table & Code Block */}
            <div className="flex flex-col justify-between gap-3 p-4 lg:col-span-5">
              {/* Mini Deploy Card */}
              <div className="rounded-lg border bg-card p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Activity className="size-3.5 text-emerald-500" />
                    <span>production-edge-01</span>
                  </div>
                  <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    READY
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>iad1 · sfo1 · hnd1</span>
                  <span>0 errors / 24h</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setView("dashboard")}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-foreground px-3 text-[11px] font-semibold text-background hover:opacity-90"
                  >
                    打开仪表盘
                    <ArrowUpRight className="size-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("scale")}
                    className="inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-[11px] hover:bg-muted"
                  >
                    100–900 字重
                  </button>
                </div>
              </div>

              {/* Compact Table */}
              <div className="overflow-hidden rounded-lg border bg-card">
                <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">RECENT DEPLOYMENTS</span>
                  <span>4 runs</span>
                </div>
                <table className="w-full text-left text-[11.5px]">
                  <tbody className="divide-y">
                    {DEPLOYMENTS.map((d) => (
                      <tr key={d.id} className="hover:bg-muted/30">
                        <td className="px-2.5 py-1.5 font-medium">{d.id}</td>
                        <td className="px-2 py-1.5 text-muted-foreground">{d.region}</td>
                        <td className="px-2 py-1.5 text-right">{d.latency}</td>
                        <td className="px-2.5 py-1.5 text-right text-muted-foreground">{d.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Code Snippet */}
              <div className="rounded-lg border bg-zinc-950 p-3 text-zinc-100">
                <div className="mb-1 flex items-center justify-between text-[10.5px] text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Terminal className="size-3" />
                    next.config.ts
                  </span>
                  <span>Geist Mono</span>
                </div>
                <pre className="overflow-x-auto text-[11.5px] leading-[1.6]" style={{ fontFamily: FONT_MONO }}>
{`export default {
  experimental: { ppr: true, reactCompiler: true },
  images: { formats: ["image/avif", "image/webp"] },
};`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {view === "dashboard" && (
          <div className="flex h-full flex-col justify-between gap-3.5 p-5">
            {/* Top KPI Row */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { label: "REQ / MIN", val: "48,920", delta: "+6.4%" },
                { label: "EDGE P95", val: "14.2ms", delta: "-1.8ms" },
                { label: "ERROR RATE", val: "0.012%", delta: "NOMINAL" },
                { label: "BUILD TIME", val: "28.4s", delta: "CACHED" },
              ].map((m) => (
                <div key={m.label} className="rounded-lg border bg-card p-3">
                  <div className="flex items-center justify-between text-[10.5px] text-muted-foreground">
                    <span>{m.label}</span>
                    <Cpu className="size-3" />
                  </div>
                  <div className="mt-1 text-[24px] font-semibold tracking-tight text-foreground">{m.val}</div>
                  <div className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">{m.delta}</div>
                </div>
              ))}
            </div>

            {/* Interactive Filtered Table */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-3.5 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">EDGE DEPLOYMENT LEDGER</span>
                  <span className="text-[11px] text-muted-foreground">点击筛选环境</span>
                </div>
                <div className="flex items-center gap-1">
                  {(["all", "prod", "preview"] as const).map((env) => (
                    <button
                      key={env}
                      type="button"
                      onClick={() => setEnvFilter(env)}
                      className={cn(
                        "cursor-pointer rounded border px-2 py-0.5 text-[11px] uppercase transition-colors",
                        envFilter === env
                          ? "border-foreground bg-foreground text-background"
                          : "bg-background text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {env}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b bg-muted/20 text-[11px] text-muted-foreground">
                    <tr>
                      <th className="px-3.5 py-2 font-medium">DEPLOY ID</th>
                      <th className="px-2.5 py-2 font-medium">ENV</th>
                      <th className="px-2.5 py-2 font-medium">REGION</th>
                      <th className="px-2.5 py-2 font-medium">COMMIT</th>
                      <th className="px-2.5 py-2 text-right font-medium">LATENCY</th>
                      <th className="px-3.5 py-2 text-right font-medium">AGE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredDeployments.map((d) => (
                      <tr key={d.id} className="hover:bg-muted/30">
                        <td className="px-3.5 py-2 font-semibold">{d.id}</td>
                        <td className="px-2.5 py-2">
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase",
                              d.env === "prod"
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "bg-sky-500/15 text-sky-700 dark:text-sky-300",
                            )}
                          >
                            {d.env}
                          </span>
                        </td>
                        <td className="px-2.5 py-2 text-muted-foreground">{d.region}</td>
                        <td className="px-2.5 py-2">{d.commit}</td>
                        <td className="px-2.5 py-2 text-right font-medium">{d.latency}</td>
                        <td className="px-3.5 py-2 text-right text-muted-foreground">{d.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Shortcut Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/25 px-3.5 py-2 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-3">
                <span>
                  <kbd className="mr-1 rounded border bg-background px-1.5 py-0.5 text-foreground" style={{ fontFamily: FONT_MONO }}>⌘K</kbd>
                  Command Menu
                </span>
                <span>
                  <kbd className="mr-1 rounded border bg-background px-1.5 py-0.5 text-foreground" style={{ fontFamily: FONT_MONO }}>G D</kbd>
                  Deployments
                </span>
                <span>
                  <kbd className="mr-1 rounded border bg-background px-1.5 py-0.5 text-foreground" style={{ fontFamily: FONT_MONO }}>L</kbd>
                  Stream Logs
                </span>
              </div>
              <span>Geist Mono Variable · Swiss Grid</span>
            </div>
          </div>
        )}

        {view === "scale" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="space-y-2.5 p-5 lg:col-span-7">
              <div className="text-xs font-semibold text-muted-foreground">字号阶梯（11px–38px）</div>
              <div className="divide-y rounded-lg border bg-card">
                {SCALE_STEPS.map((step) => (
                  <div key={step.label} className="px-4 py-2.5">
                    <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{step.label}</span>
                      <span>wght {step.weight}</span>
                    </div>
                    <div
                      className="truncate text-foreground"
                      style={{
                        fontSize: `${step.size}px`,
                        fontWeight: step.weight,
                        fontStyle: italic ? "italic" : "normal",
                        lineHeight: 1.25,
                      }}
                    >
                      {step.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 p-5 lg:col-span-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">100–900 全字重矩阵</span>
                  <span className="text-muted-foreground">{italic ? "Italic" : "Roman"}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {WEIGHTS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeight(w)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors",
                        weight === w ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted/60",
                      )}
                    >
                      <div
                        className="text-lg leading-none"
                        style={{ fontWeight: w, fontStyle: italic ? "italic" : "normal" }}
                      >
                        Ag 09
                      </div>
                      <div
                        className={cn(
                          "mt-1 text-[10.5px]",
                          weight === w ? "text-background/75" : "text-muted-foreground",
                        )}
                      >
                        wght {w}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border bg-muted/35 p-3 text-xs leading-relaxed">
                <div className="font-semibold text-foreground">数字与标点集</div>
                <div className="mt-1 text-muted-foreground">
                  0123456789 · 0O 1lI · $ € ¥ £ % # @ &amp; * + - = / \ : ; {"{ } [ ] ( ) < >"}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "playground" && (
          <div className="flex h-full flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3.5 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {PLAY_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setSampleText(p.text)}
                    className="cursor-pointer rounded-md border bg-background px-2.5 py-1 text-xs hover:bg-muted"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字重</span>
                  <input
                    type="range"
                    min={100}
                    max={900}
                    step={50}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-foreground"
                  />
                  <span className="w-7 text-foreground tabular-nums">{weight}</span>
                </label>

                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字号</span>
                  <input
                    type="range"
                    min={11}
                    max={36}
                    step={1}
                    value={playSize}
                    onChange={(e) => setPlaySize(Number(e.target.value))}
                    className="h-1.5 w-20 cursor-pointer accent-foreground"
                  />
                  <span className="w-8 text-foreground tabular-nums">{playSize}px</span>
                </label>

                <label className="flex items-center gap-1.5 text-muted-foreground">
                  <span>字距</span>
                  <input
                    type="range"
                    min={-0.04}
                    max={0.08}
                    step={0.01}
                    value={playTracking}
                    onChange={(e) => setPlayTracking(Number(e.target.value))}
                    className="h-1.5 w-16 cursor-pointer accent-foreground"
                  />
                  <span className="w-10 text-foreground tabular-nums">{playTracking.toFixed(2)}em</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setSampleText(PLAY_PRESETS[0].text);
                    setWeight(500);
                    setPlaySize(19);
                    setPlayTracking(-0.01);
                    setItalic(false);
                  }}
                  title="重置"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border bg-background text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
            </div>

            <textarea
              aria-label="编辑 Geist Mono 试打文本"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="min-h-0 flex-1 resize-none rounded-xl border bg-card p-5 text-foreground outline-none focus:border-foreground/40"
              style={{
                fontFamily: FONT_MONO,
                fontSize: `${playSize}px`,
                fontWeight: weight,
                fontStyle: italic ? "italic" : "normal",
                letterSpacing: `${playTracking}em`,
                lineHeight: 1.65,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
