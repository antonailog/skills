// 来源：https://rsms.me/inter/ ｜ 许可证：SIL OFL 1.1（@fontsource-variable/inter@5.3.0）
// 移植说明：自建 1500×560 字体样张迷你应用框；字体经本地 @fontsource-variable/inter 的 opsz.css / opsz-italic.css 离线加载，仅作用于 Demo 容器内。

import { useState, type CSSProperties } from "react";
import { Check, Copy, RotateCcw, SlidersHorizontal } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./fonts";

const FONT_FAMILY = "'Inter Variable', sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const VIEWS = [
  { key: "overview", label: "综合样张" },
  { key: "axes", label: "字轴与阶梯" },
  { key: "interface", label: "真实界面" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

const SCALE_STEPS = [
  { label: "Display", size: 42, weight: 700, tracking: "-0.03em", opsz: 32, sample: "Precision at every pixel scale" },
  { label: "H1", size: 28, weight: 600, tracking: "-0.022em", opsz: 28, sample: "现代数字界面无衬线基准 · Optical Clarity" },
  { label: "H2", size: 20, weight: 600, tracking: "-0.015em", opsz: 20, sample: "System Telemetry & Billing Overview" },
  { label: "Body", size: 14, weight: 400, tracking: "-0.006em", opsz: 14, sample: "高 x-height 与开放字怀让 14px 正文在中英文混排下保持冷静锐利。" },
  { label: "Caption", size: 11, weight: 500, tracking: "0.01em", opsz: 14, sample: "UPDATED 2026-11-25 18:04:09 UTC · BUILD #4092 · 11PX LEGIBILITY" },
] as const;

const METRIC_ROWS = [
  { service: "api-gateway-us", region: "iad1", req: "1,482,910", p99: "14.2 ms", delta: "+0.8%", cost: "$1,109.40" },
  { service: "vector-index-02", region: "sfo1", req: "911,045", p99: "28.7 ms", delta: "-3.4%", cost: "$842.15" },
  { service: "inference-edge", region: "hnd1", req: "2,019,884", p99: "19.0 ms", delta: "+1.2%", cost: "$2,390.00" },
  { service: "auth-session-db", region: "fra1", req: "604,118", p99: "06.5 ms", delta: "-0.1%", cost: "$418.75" },
];

export default function FontInterDemo() {
  const [view, setView] = useState<ViewKey>("overview");
  const [sampleText, setSampleText] = useState("Built for crisp interfaces & dense data — 清晰冷静的界面无衬线");
  const [weight, setWeight] = useState(600);
  const [opsz, setOpsz] = useState(28);
  const [italic, setItalic] = useState(false);
  const [tnum, setTnum] = useState(true);
  const [cv05, setCv05] = useState(true);
  const [ss01, setSs01] = useState(false);
  const [slashedZero, setSlashedZero] = useState(false);
  const [copied, setCopied] = useState(false);

  const featureSettings = [
    `"tnum" ${tnum ? 1 : 0}`,
    `"cv05" ${cv05 ? 1 : 0}`,
    `"ss01" ${ss01 ? 1 : 0}`,
    `"zero" ${slashedZero ? 1 : 0}`,
  ].join(", ");

  const interactiveStyle: CSSProperties = {
    fontWeight: weight,
    fontStyle: italic ? "italic" : "normal",
    fontOpticalSizing: "none",
    fontVariationSettings: `"opsz" ${opsz}`,
    fontFeatureSettings: featureSettings,
  };

  const resetControls = () => {
    setSampleText("Built for crisp interfaces & dense data — 清晰冷静的界面无衬线");
    setWeight(600);
    setOpsz(28);
    setItalic(false);
    setTnum(true);
    setCv05(true);
    setSs01(false);
    setSlashedZero(false);
  };

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(`font-family: ${FONT_FAMILY};`);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{ fontFamily: FONT_FAMILY }}
    >
      {/* Top specimen bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 items-center justify-center rounded-md bg-foreground text-xs font-bold text-background">
              In
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">Inter Variable</div>
              <div className="text-[11px] text-muted-foreground">wght 100–900 · opsz 14–32 · SIL OFL</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Inter 样张视图" />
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
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            <span className="italic">Italic</span>
          </button>
          <button
            type="button"
            onClick={() => setTnum((v) => !v)}
            aria-pressed={tnum}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-xs font-medium transition-colors",
              tnum
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            tnum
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
            {copied ? "已复制 CSS" : "font-family"}
          </button>
        </div>
      </header>

      {/* Main body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {view === "overview" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Left column: Hero interactive specimen + bilingual body + numerals */}
            <div className="col-span-7 flex min-w-0 flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span className="font-medium uppercase tracking-wider">Interactive Specimen · 实时试打</span>
                  <span className="tabular-nums">
                    wght {weight} · opsz {opsz} · {italic ? "Italic" : "Roman"}
                  </span>
                </div>

                <input
                  type="text"
                  aria-label="编辑 Inter 试打文本"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  style={interactiveStyle}
                  className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-[30px] leading-[1.15] tracking-[-0.025em] text-foreground outline-none transition-colors hover:border-border focus:border-ring focus:bg-muted/30"
                />

                <div className="grid grid-cols-2 gap-3 border-t pt-2.5">
                  <div>
                    <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      English Paragraph · 13.5px / 1.55
                    </div>
                    <p
                      className="text-[13.5px] leading-[1.55] text-foreground/90"
                      style={{ fontFeatureSettings: featureSettings, fontStyle: italic ? "italic" : "normal" }}
                    >
                      Inter features a tall x-height to aid readability of mixed-case and lower-case text. Optical sizing
                      tightens display headers while opening small 11px captions.
                    </p>
                  </div>
                  <div>
                    <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      中英混排正文 · 13.5px / 1.6
                    </div>
                    <p
                      className="text-[13.5px] leading-[1.6] text-foreground/90"
                      style={{ fontFeatureSettings: featureSettings }}
                    >
                      现代后台产品与 AI 工作台的黄金无衬线基准：在 11px 密排表格到 48px 数据标题间始终保持均匀灰度，支持{" "}
                      <span className="font-semibold">tnum</span> 等宽数字与 <span className="font-semibold">cv05</span> 尾钩小 L。
                    </p>
                  </div>
                </div>
              </div>

              {/* Compact axis & OpenType strip */}
              <div className="space-y-2.5 rounded-md border bg-muted/30 p-3">
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-muted-foreground">Weight (wght)</span>
                      <span className="font-semibold tabular-nums">{weight}</span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={900}
                      step={10}
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-foreground"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-muted-foreground">Optical Size (opsz)</span>
                      <span className="font-semibold tabular-nums">{opsz}pt</span>
                    </div>
                    <input
                      type="range"
                      min={14}
                      max={32}
                      step={1}
                      value={opsz}
                      onChange={(e) => setOpsz(Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-foreground"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { key: "tnum", label: "tnum 等宽数字", active: tnum, toggle: () => setTnum((v) => !v) },
                      { key: "cv05", label: "cv05 尾钩 l", active: cv05, toggle: () => setCv05((v) => !v) },
                      { key: "ss01", label: "ss01 开放数字", active: ss01, toggle: () => setSs01((v) => !v) },
                      { key: "zero", label: "zero 斜线 0", active: slashedZero, toggle: () => setSlashedZero((v) => !v) },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={opt.toggle}
                        aria-pressed={opt.active}
                        className={cn(
                          "cursor-pointer rounded border px-2 py-0.5 text-[11px] font-medium transition-colors",
                          opt.active
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div
                    className="text-xs font-medium tracking-wide text-foreground"
                    style={{ fontFeatureSettings: featureSettings }}
                  >
                    Il1 · 0O · 1469 · ¥9,842.50 «“—”»
                  </div>
                </div>
              </div>

              {/* Numerals & punctuation showcase */}
              <div className="flex items-center justify-between gap-3 border-t pt-2.5 text-xs">
                <div className="min-w-0 truncate" style={{ fontFeatureSettings: featureSettings }}>
                  <span className="mr-2 text-[11px] text-muted-foreground">数字与标点</span>
                  <span className="font-semibold tracking-tight">0123456789</span>
                  <span className="mx-2 text-muted-foreground">·</span>
                  <span>AaBbCcDdEeFfGg — “中文引号”、『书名』、@#%&amp;±×÷→↗</span>
                </div>
                <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  x-height 72%
                </span>
              </div>
            </div>

            {/* Right column: Mini UI preview (Buttons + Tabular Table + Code) */}
            <div className="col-span-5 flex min-w-0 flex-col justify-between gap-3">
              {/* Mini UI controls */}
              <div className="rounded-lg border bg-card p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-tight">界面控件与层级</span>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    Production Ready
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-md bg-foreground px-3 text-xs font-medium text-background"
                  >
                    Deploy Cluster
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-md border bg-background px-3 text-xs font-medium text-foreground"
                  >
                    导出报表 CSV
                  </button>
                  <span className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                    v4.1 Variable
                  </span>
                </div>
              </div>

              {/* Compact tabular-nums data table */}
              <div className="flex-1 rounded-lg border bg-card p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-tight">数据表格 · {tnum ? "tabular-nums 已开" : "比例数字"}</span>
                  <span className="text-[11px] text-muted-foreground">11.5px 高密度测试</span>
                </div>
                <table className="w-full text-left text-[11.5px]" style={{ fontFeatureSettings: featureSettings }}>
                  <thead>
                    <tr className="border-b text-[10.5px] font-medium text-muted-foreground">
                      <th className="pb-1.5 font-medium">Service</th>
                      <th className="pb-1.5 text-right font-medium">Requests</th>
                      <th className="pb-1.5 text-right font-medium">P99</th>
                      <th className="pb-1.5 text-right font-medium">Monthly</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {METRIC_ROWS.map((r) => (
                      <tr key={r.service}>
                        <td className="py-1.5 font-medium">{r.service}</td>
                        <td className="py-1.5 text-right text-muted-foreground">{r.req}</td>
                        <td className="py-1.5 text-right">{r.p99}</td>
                        <td className="py-1.5 text-right font-semibold">{r.cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mini code + inline badge */}
              <div className="rounded-lg border bg-muted/40 px-3.5 py-2.5">
                <div className="mb-1 flex items-center justify-between text-[10.5px] text-muted-foreground">
                  <span className="font-medium">CSS Token 片段</span>
                  <span>opsz 自动联动字号</span>
                </div>
                <pre
                  className="overflow-x-auto text-[11px] leading-relaxed text-foreground/90"
                  style={{ fontFamily: MONO_FALLBACK }}
                >{`--font-sans: 'Inter Variable', sans-serif;
font-feature-settings: ${featureSettings};`}</pre>
              </div>
            </div>
          </div>
        )}

        {view === "axes" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Left: Weight ramp 100-900 + opsz 14 vs 32 comparison */}
            <div className="col-span-6 flex flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold">字重阶梯 100 – 900（连续可变）</span>
                  <span className="text-[11px] text-muted-foreground">{italic ? "Italic 斜体" : "Roman 正体"}</span>
                </div>
                <div className="space-y-1">
                  {WEIGHTS.map((w) => (
                    <div
                      key={w}
                      className="flex items-baseline justify-between gap-3 rounded px-1.5 py-0.5 hover:bg-muted/50"
                    >
                      <span className="w-8 shrink-0 text-[11px] text-muted-foreground tabular-nums">{w}</span>
                      <span
                        className="min-w-0 flex-1 truncate text-[15px]"
                        style={{
                          fontWeight: w,
                          fontStyle: italic ? "italic" : "normal",
                          fontFeatureSettings: featureSettings,
                        }}
                      >
                        The quick brown fox jumps — 界面清晰度与灰度控制
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Optical size 14 vs 32 explicit comparison */}
              <div className="rounded-md border bg-muted/30 p-3">
                <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                  <span>光学尺寸对照：opsz 14（正文）vs opsz 32（展示）</span>
                  <span>同字号 26px / 600</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="w-14 shrink-0 rounded bg-background px-1.5 py-0.5 text-center text-[10px] font-semibold tabular-nums">
                      opsz 14
                    </span>
                    <span
                      className="truncate text-[26px] leading-none font-semibold"
                      style={{ fontOpticalSizing: "none", fontVariationSettings: '"opsz" 14' }}
                    >
                      Hamburgefonstiv 0123456
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="w-14 shrink-0 rounded bg-foreground px-1.5 py-0.5 text-center text-[10px] font-semibold text-background tabular-nums">
                      opsz 32
                    </span>
                    <span
                      className="truncate text-[26px] leading-none font-semibold"
                      style={{ fontOpticalSizing: "none", fontVariationSettings: '"opsz" 32' }}
                    >
                      Hamburgefonstiv 0123456
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Type scale ladder + proportional vs tabular comparison */}
            <div className="col-span-6 flex flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold">字号阶梯（11px – 42px）</span>
                  <span className="text-[11px] text-muted-foreground">含推荐字距与光学尺寸</span>
                </div>
                <div className="space-y-2.5">
                  {SCALE_STEPS.map((step) => (
                    <div key={step.label} className="border-b border-border/60 pb-2 last:border-b-0 last:pb-0">
                      <div className="mb-0.5 flex items-center gap-2 text-[10.5px] text-muted-foreground tabular-nums">
                        <span className="font-semibold text-foreground">{step.label}</span>
                        <span>{step.size}px</span>
                        <span>w{step.weight}</span>
                        <span>opsz {step.opsz}</span>
                      </div>
                      <div
                        className="truncate leading-tight"
                        style={{
                          fontSize: step.size,
                          fontWeight: step.weight,
                          letterSpacing: step.tracking,
                          fontOpticalSizing: "none",
                          fontVariationSettings: `"opsz" ${step.opsz}`,
                          fontStyle: italic ? "italic" : "normal",
                        }}
                      >
                        {step.sample}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Proportional vs Tabular numerals comparison */}
              <div className="grid grid-cols-2 gap-3 rounded-md border bg-muted/30 p-3">
                <div>
                  <div className="mb-1 text-[10.5px] font-medium text-muted-foreground">默认比例数字（pnum）</div>
                  <div className="space-y-0.5 text-sm font-medium" style={{ fontFeatureSettings: '"tnum" 0' }}>
                    <div>1,111,111.00</div>
                    <div>8,888,888.00</div>
                    <div>4,019,205.11</div>
                  </div>
                </div>
                <div className="border-l pl-3">
                  <div className="mb-1 text-[10.5px] font-medium text-foreground">表格等宽数字（tnum）</div>
                  <div className="space-y-0.5 text-sm font-medium" style={{ fontFeatureSettings: '"tnum" 1' }}>
                    <div>1,111,111.00</div>
                    <div>8,888,888.00</div>
                    <div>4,019,205.11</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "interface" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Article & UI summary */}
            <div className="col-span-5 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
                  <SlidersHorizontal className="size-3.5" />
                  <span>Release Notes · v4.1.0</span>
                  <span>·</span>
                  <span className="tabular-nums">2026-11-25</span>
                </div>
                <h2
                  className="text-[22px] leading-snug font-bold tracking-[-0.025em]"
                  style={{ fontOpticalSizing: "none", fontVariationSettings: '"opsz" 24' }}
                >
                  设计系统升级：更锐利的高密度表格排版
                </h2>
                <p className="text-[13.5px] leading-[1.6] text-muted-foreground">
                  When interfaces scale to thousands of telemetry rows, typographic neutrality prevents visual fatigue.
                  Inter keeps Latin metrics aligned with CJK punctuation across buttons, badges, and long-form docs.
                </p>
                <p className="text-[13.5px] leading-[1.65] text-foreground/90">
                  在数据密集型 SaaS 工作台里，启用 <code className="rounded bg-muted px-1 py-0.5 text-xs">tabular-nums</code>{" "}
                  可确保实时刷新的金额与延迟数字完全垂直对齐，不再左右抖动。
                </p>
              </div>

              <div className="space-y-2.5 border-t pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-md bg-foreground px-3.5 text-xs font-semibold text-background"
                  >
                    Apply to Workspace
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-md border bg-background px-3 text-xs font-medium"
                  >
                    查看完整变更
                  </button>
                  <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">128 tests passed</span>
                </div>
                <pre
                  className="rounded-md bg-muted/60 px-3 py-2 text-[11px] leading-relaxed text-foreground"
                  style={{ fontFamily: MONO_FALLBACK }}
                >{`import '@fontsource-variable/inter/opsz.css';
const metrics = { opsz: 14, tnum: true, cv05: true };`}</pre>
              </div>
            </div>

            {/* Full SaaS table & KPI strip */}
            <div className="col-span-7 flex flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Active Sessions", value: "48,920", diff: "+12.4%" },
                  { label: "Median Latency", value: "14.2 ms", diff: "-2.1 ms" },
                  { label: "Monthly Spend", value: "$4,760.30", diff: "98.2% quota" },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-md border bg-muted/25 p-3">
                    <div className="text-[11px] font-medium text-muted-foreground">{kpi.label}</div>
                    <div
                      className="mt-1 text-xl font-bold tracking-[-0.025em]"
                      style={{ fontFeatureSettings: featureSettings }}
                    >
                      {kpi.value}
                    </div>
                    <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">{kpi.diff}</div>
                  </div>
                ))}
              </div>

              <div className="flex-1 rounded-md border">
                <div className="flex items-center justify-between border-b bg-muted/30 px-3 py-2">
                  <span className="text-xs font-semibold">Cluster Usage Breakdown</span>
                  <span className="text-[11px] text-muted-foreground">Toggle tnum in toolbar to compare alignment</span>
                </div>
                <table className="w-full text-left text-xs" style={{ fontFeatureSettings: featureSettings }}>
                  <thead>
                    <tr className="border-b text-[11px] text-muted-foreground">
                      <th className="px-3 py-2 font-medium">Service</th>
                      <th className="px-3 py-2 font-medium">Region</th>
                      <th className="px-3 py-2 text-right font-medium">Requests</th>
                      <th className="px-3 py-2 text-right font-medium">P99 Latency</th>
                      <th className="px-3 py-2 text-right font-medium">Delta</th>
                      <th className="px-3 py-2 text-right font-medium">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {METRIC_ROWS.map((row) => (
                      <tr key={row.service} className="hover:bg-muted/30">
                        <td className="px-3 py-2 font-medium">{row.service}</td>
                        <td className="px-3 py-2">
                          <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                            {row.region}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">{row.req}</td>
                        <td className="px-3 py-2 text-right">{row.p99}</td>
                        <td className="px-3 py-2 text-right text-muted-foreground">{row.delta}</td>
                        <td className="px-3 py-2 text-right font-semibold">{row.cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
