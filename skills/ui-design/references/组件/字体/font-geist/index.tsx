// 来源：https://vercel.com/font ｜ 许可证：SIL OFL 1.1（@fontsource-variable/geist@5.3.0）
// 移植说明：自建 1500×560 字体样张迷你应用框；字体经本地 @fontsource-variable/geist 离线加载，仅作用于 Demo 容器内。

import { useState, type CSSProperties } from "react";
import { ArrowUpRight, Check, Copy, RotateCcw, Terminal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./fonts";

const FONT_FAMILY = "'Geist Variable', sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const VIEWS = [
  { key: "overview", label: "综合样张" },
  { key: "contrast", label: "亮暗双底对照" },
  { key: "scale", label: "字重与界面" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

const TRACKING_OPTIONS = [
  { key: "-0.04em", label: "紧凑 -0.04em" },
  { key: "-0.02em", label: "默认 -0.02em" },
  { key: "0em", label: "标准 0em" },
] as const;

const DEPLOYMENTS = [
  { id: "dpl_9f4a", branch: "main", status: "Ready", duration: "18s", requests: "2.41M", size: "142 kB" },
  { id: "dpl_8c21", branch: "feat/edge-cache", status: "Ready", duration: "21s", requests: "840K", size: "138 kB" },
  { id: "dpl_7b09", branch: "fix/streaming", status: "Building", duration: "09s", requests: "119K", size: "140 kB" },
];

export default function FontGeistDemo() {
  const [view, setView] = useState<ViewKey>("overview");
  const [sampleText, setSampleText] = useState("Develop. Preview. Ship. — 瑞士几何极简无衬线");
  const [weight, setWeight] = useState(600);
  const [tracking, setTracking] = useState<string>("-0.04em");
  const [italic, setItalic] = useState(false);
  const [copied, setCopied] = useState(false);

  const heroStyle: CSSProperties = {
    fontWeight: weight,
    fontStyle: italic ? "italic" : "normal",
    letterSpacing: tracking,
  };

  const resetControls = () => {
    setSampleText("Develop. Preview. Ship. — 瑞士几何极简无衬线");
    setWeight(600);
    setTracking("-0.04em");
    setItalic(false);
  };

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(`font-family: ${FONT_FAMILY};`);
    } catch {
      // Clipboard may be unavailable
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{ fontFamily: FONT_FAMILY }}
    >
      {/* Top toolbar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 items-center justify-center rounded-md bg-foreground text-xs font-bold tracking-tighter text-background">
              ▲
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">Geist Variable</div>
              <div className="text-[11px] text-muted-foreground">Vercel · wght 100–900 · SIL OFL</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Geist 样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          {TRACKING_OPTIONS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTracking(t.key)}
              aria-pressed={tracking === t.key}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center rounded-md border px-2 text-[11px] font-medium transition-colors",
                tracking === t.key
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setItalic((v) => !v)}
            aria-pressed={italic}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-xs font-medium transition-colors",
              italic
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            <span className="italic">Italic</span>
          </button>
          <button
            type="button"
            onClick={resetControls}
            title="重置参数"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={copyCss}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5 text-muted-foreground" />}
            {copied ? "已复制" : "CSS"}
          </button>
        </div>
      </header>

      {/* Main body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {view === "overview" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Left: Crisp Swiss Display + KPI numbers + bilingual copy */}
            <div className="col-span-7 flex min-w-0 flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-medium uppercase tracking-wider">Swiss Neo-Grotesque · 实时试打</span>
                  <span className="tabular-nums">
                    wght {weight} · tracking {tracking}
                  </span>
                </div>
                <input
                  type="text"
                  aria-label="编辑 Geist 试打文本"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  style={heroStyle}
                  className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-[34px] leading-[1.12] text-foreground outline-none transition-colors hover:border-border focus:border-ring focus:bg-muted/30"
                />

                {/* Signature tight-tracked KPI strip */}
                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  {[
                    { num: "99.99%", label: "Edge Uptime" },
                    { num: "11.4ms", label: "Global TTFB" },
                    { num: "$0.004", label: "Per 1K Invocations" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-md border bg-muted/25 px-3 py-2">
                      <div
                        className="text-2xl font-bold tracking-[-0.04em] tabular-nums"
                        style={{ fontStyle: italic ? "italic" : "normal" }}
                      >
                        {kpi.num}
                      </div>
                      <div className="text-[11px] text-muted-foreground">{kpi.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bilingual paragraph */}
              <div className="grid grid-cols-2 gap-3 border-t pt-2.5">
                <p
                  className="text-[13px] leading-[1.58] text-foreground/90"
                  style={{ fontStyle: italic ? "italic" : "normal" }}
                >
                  Designed for developers and designers, Geist draws on Swiss modernist typography with crisp terminals,
                  tight tracking, and balanced geometry built to pair with Geist Mono.
                </p>
                <p className="text-[13px] leading-[1.6] text-muted-foreground">
                  shadcn/ui 与现代 AI 开发者产品的标志性视觉语言：相比 Inter 收口更锐利、字面更克制，黑白极简界面与大号数字指标表现极具工程质感。
                </p>
              </div>

              {/* Weight slider + numerals/punctuation */}
              <div className="space-y-2 rounded-md border bg-muted/30 p-3">
                <label className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-[11px] font-medium text-muted-foreground">Weight (wght)</span>
                  <input
                    type="range"
                    min={100}
                    max={900}
                    step={10}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="h-1.5 flex-1 cursor-pointer accent-foreground"
                  />
                  <span className="w-8 text-right text-xs font-semibold tabular-nums">{weight}</span>
                </label>
                <div className="flex items-center justify-between border-t pt-2 text-xs">
                  <span className="font-semibold tracking-tight tabular-nums">0123456789 · $42,890.50 · 2026/11/25</span>
                  <span className="text-muted-foreground">AaGgRrQq — “标点” / [ ] &#123; &#125; →</span>
                </div>
              </div>
            </div>

            {/* Right: Vercel-style monochrome deployment panel + table + CLI snippet */}
            <div className="col-span-5 flex min-w-0 flex-col justify-between gap-3">
              {/* Monochrome dark surface preview card */}
              <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-4 text-neutral-50">
                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    Production · edge-ai-sdk
                  </span>
                  <span className="tabular-nums">v5.3.0</span>
                </div>
                <div className="mt-2 text-xl font-semibold tracking-[-0.03em]">
                  Zero-config global compute.
                </div>
                <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                  暗底高对比下 Geist 的锐利转折与紧致字距依然清晰利落。
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-7 items-center gap-1 rounded-md bg-white px-3 text-xs font-medium text-neutral-950"
                  >
                    Deploy Now <ArrowUpRight className="size-3" />
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-7 items-center rounded-md border border-neutral-700 px-3 text-xs font-medium text-neutral-200"
                  >
                    View Logs
                  </button>
                </div>
              </div>

              {/* Deployment table */}
              <div className="flex-1 rounded-lg border bg-card p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-tight">Recent Deployments</span>
                  <span className="text-[11px] text-muted-foreground">3 active</span>
                </div>
                <table className="w-full text-left text-[11.5px] tabular-nums">
                  <thead>
                    <tr className="border-b text-[10.5px] text-muted-foreground">
                      <th className="pb-1.5 font-medium">Branch</th>
                      <th className="pb-1.5 font-medium">Status</th>
                      <th className="pb-1.5 text-right font-medium">Time</th>
                      <th className="pb-1.5 text-right font-medium">Bundle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {DEPLOYMENTS.map((d) => (
                      <tr key={d.id}>
                        <td className="py-1.5 font-medium">{d.branch}</td>
                        <td className="py-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                d.status === "Ready" ? "bg-emerald-500" : "bg-amber-500",
                              )}
                            />
                            {d.status}
                          </span>
                        </td>
                        <td className="py-1.5 text-right text-muted-foreground">{d.duration}</td>
                        <td className="py-1.5 text-right font-medium">{d.size}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Code snippet */}
              <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-[11px]">
                <Terminal className="size-3.5 shrink-0 text-muted-foreground" />
                <code className="truncate" style={{ fontFamily: MONO_FALLBACK }}>
                  import &apos;@fontsource-variable/geist&apos;; // font-family: &apos;Geist Variable&apos;
                </code>
              </div>
            </div>
          </div>
        )}

        {view === "contrast" && (
          <div className="grid h-full grid-cols-2 gap-4">
            {/* Pure Light Swiss Surface */}
            <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-white p-5 text-neutral-950">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
                  <span>LIGHT SURFACE · #FFFFFF / #0A0A0A</span>
                  <span className="rounded border border-neutral-200 px-1.5 py-0.5 text-[10px]">AAA 20.1:1</span>
                </div>
                <h2
                  className="text-[32px] leading-[1.1] font-bold tracking-[-0.04em]"
                  style={{ fontStyle: italic ? "italic" : "normal" }}
                >
                  Precision engineered for modern web apps.
                </h2>
                <p className="text-[13.5px] leading-[1.6] text-neutral-600">
                  浅色纯白底面下，Geist 的中性几何笔画呈现出极高的黑白秩序感；标题收紧至 -0.04em，正文保持 14px / 400 冷静耐读。
                </p>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2 border-y border-neutral-200 py-3 tabular-nums">
                  <div>
                    <div className="text-xl font-bold tracking-[-0.03em]">128k</div>
                    <div className="text-[11px] text-neutral-500">Daily Builds</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold tracking-[-0.03em]">4.2ms</div>
                    <div className="text-[11px] text-neutral-500">Cold Start</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold tracking-[-0.03em]">100%</div>
                    <div className="text-[11px] text-neutral-500">Type Safe</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-md bg-neutral-950 px-3.5 text-xs font-medium text-white"
                  >
                    Start Deploying
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-md border border-neutral-300 bg-white px-3 text-xs font-medium text-neutral-800"
                  >
                    Read Documentation
                  </button>
                </div>
              </div>
            </div>

            {/* Pure Dark Swiss Surface */}
            <div className="flex flex-col justify-between rounded-lg border border-neutral-800 bg-neutral-950 p-5 text-neutral-50">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-neutral-400">
                  <span>DARK SURFACE · #0A0A0A / #FAFAFA</span>
                  <span className="rounded border border-neutral-800 px-1.5 py-0.5 text-[10px]">AAA 19.6:1</span>
                </div>
                <h2
                  className="text-[32px] leading-[1.1] font-bold tracking-[-0.04em]"
                  style={{ fontStyle: italic ? "italic" : "normal" }}
                >
                  Precision engineered for modern web apps.
                </h2>
                <p className="text-[13.5px] leading-[1.6] text-neutral-400">
                  深色暗黑底面下，Geist 的均匀笔宽有效抑制发光溢出（halation），400 正文与 600–700 指标数字形成干净的层级反差。
                </p>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2 border-y border-neutral-800 py-3 tabular-nums">
                  <div>
                    <div className="text-xl font-bold tracking-[-0.03em]">128k</div>
                    <div className="text-[11px] text-neutral-400">Daily Builds</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold tracking-[-0.03em]">4.2ms</div>
                    <div className="text-[11px] text-neutral-400">Cold Start</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold tracking-[-0.03em]">100%</div>
                    <div className="text-[11px] text-neutral-400">Type Safe</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-md bg-white px-3.5 text-xs font-medium text-neutral-950"
                  >
                    Start Deploying
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-md border border-neutral-700 bg-neutral-900 px-3 text-xs font-medium text-neutral-200"
                  >
                    Read Documentation
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "scale" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Weight 100-900 */}
            <div className="col-span-6 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold">字重阶梯 100 – 900</span>
                  <span className="text-[11px] text-muted-foreground">Variable wght axis</span>
                </div>
                <div className="space-y-1.5">
                  {WEIGHTS.map((w) => (
                    <div key={w} className="flex items-baseline gap-3">
                      <span className="w-8 shrink-0 text-[11px] text-muted-foreground tabular-nums">{w}</span>
                      <span
                        className="min-w-0 flex-1 truncate text-[16px]"
                        style={{ fontWeight: w, fontStyle: italic ? "italic" : "normal", letterSpacing: tracking }}
                      >
                        Geist Sans 0123456789 — 极简开发者字体
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t pt-2.5 text-xs text-muted-foreground">
                建议搭配 <code className="rounded bg-muted px-1 py-0.5 text-foreground">Geist Mono Variable</code> 共享基线与 x-height。
              </div>
            </div>

            {/* Type scale + UI snippet */}
            <div className="col-span-6 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div className="space-y-3">
                <div className="text-xs font-semibold">字号阶梯（12px – 44px）</div>
                {[
                  { tag: "44 / 700", size: 44, weight: 700, track: "-0.045em", text: "Ship faster." },
                  { tag: "28 / 600", size: 28, weight: 600, track: "-0.03em", text: "Edge Network Telemetry 边缘节点" },
                  { tag: "18 / 500", size: 18, weight: 500, track: "-0.015em", text: "Composable UI primitives with zero runtime overhead." },
                  { tag: "14 / 400", size: 14, weight: 400, track: "0em", text: "正文与表单控件默认字号：清晰、克制、信息密度均衡。" },
                  { tag: "12 / 500", size: 12, weight: 500, track: "0.02em", text: "STATUS: OPERATIONAL · REGION: SFO1 · SHA 8F91C0A" },
                ].map((s) => (
                  <div key={s.tag} className="border-b border-border/60 pb-2 last:border-b-0">
                    <div className="text-[10px] text-muted-foreground tabular-nums">{s.tag} · {s.track}</div>
                    <div
                      className="truncate leading-tight"
                      style={{
                        fontSize: s.size,
                        fontWeight: s.weight,
                        letterSpacing: s.track,
                        fontStyle: italic ? "italic" : "normal",
                      }}
                    >
                      {s.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
