// 来源：https://fonts.google.com/specimen/Instrument+Serif ｜ 许可证：SIL OFL 1.1（@fontsource/instrument-serif@5.3.0）
// 移植说明：自建 1500×560 展示衬线样张框；加载 400.css / 400-italic.css 离线字体，仅作用于 Demo 容器内。仅含 400 单字重，专为 28px+ 大标题与正斜混排设计。

import { useState } from "react";
import { AlertCircle, ArrowUpRight, Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./fonts";

const FONT_FAMILY = "'Instrument Serif', serif";
const SANS_FALLBACK = "ui-sans-serif, system-ui, -apple-system, sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const VIEWS = [
  { key: "hero", label: "正斜混排与着陆页" },
  { key: "scale", label: "大字号阶梯（28–72px）" },
  { key: "cards", label: "卡片与适用边界" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const HEADLINE_PRESETS = [
  {
    key: "ai",
    label: "AI 产品着陆页",
    prefix: "Intelligence that feels",
    emphasis: "effortlessly human.",
    zh: "窄身、高对比与优雅斜体：AI 产品与设计工具最爱的 Hero 标题混排语言。",
  },
  {
    key: "studio",
    label: "设计工作室",
    prefix: "Crafting digital",
    emphasis: "instruments of thought.",
    zh: "仅 400 单字重，靠垂直比例与局部斜体制造杂志封面的呼吸与高级感。",
  },
  {
    key: "editorial",
    label: "专栏封面",
    prefix: "The future of",
    emphasis: "quiet software.",
    zh: "大字号标题配克制的无衬线副文案，中英混排时建议中文副标题走无衬线或思源宋体。",
  },
] as const;

const SPEC_ROWS = [
  { role: "Hero Headline", size: "56–72px", style: "Regular + Italic mix", fit: "极佳" },
  { role: "Section Title / Quote", size: "28–44px", style: "Regular / Italic", fit: "推荐" },
  { role: "Card Title", size: "24–28px", style: "Regular 400", fit: "可用" },
  { role: "Dense Body / Table", size: "11–14px", style: "不建议（竖细比过高）", fit: "避免" },
];

export default function FontInstrumentSerifDemo() {
  const [view, setView] = useState<ViewKey>("hero");
  const [prefix, setPrefix] = useState("Intelligence that feels");
  const [emphasis, setEmphasis] = useState("effortlessly human.");
  const [italicEmphasis, setItalicEmphasis] = useState(true);
  const [heroSize, setHeroSize] = useState(60);
  const [copied, setCopied] = useState(false);

  const resetControls = () => {
    setPrefix("Intelligence that feels");
    setEmphasis("effortlessly human.");
    setItalicEmphasis(true);
    setHeroSize(60);
  };

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(`font-family: ${FONT_FAMILY};\nfont-weight: 400;`);
    } catch {
      // Clipboard may be unavailable
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={{ fontFamily: SANS_FALLBACK }}
    >
      {/* Top toolbar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex size-6 items-center justify-center rounded-md bg-foreground text-base italic text-background"
              style={{ fontFamily: FONT_FAMILY }}
            >
              I
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold">Instrument Serif</div>
              <div className="text-[11px] text-muted-foreground">400 Regular &amp; Italic · Display Only</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Instrument Serif 样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          {HEADLINE_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => {
                setPrefix(p.prefix);
                setEmphasis(p.emphasis);
              }}
              className={cn(
                "hidden h-7 cursor-pointer items-center rounded-md border px-2 text-[11px] font-medium transition-colors lg:inline-flex",
                prefix === p.prefix && emphasis === p.emphasis
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setItalicEmphasis((v) => !v)}
            aria-pressed={italicEmphasis}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-md border px-2.5 text-xs font-medium transition-colors",
              italicEmphasis
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:bg-muted",
            )}
          >
            <span className="italic" style={{ fontFamily: FONT_FAMILY }}>
              局部斜体
            </span>
          </button>
          <button
            type="button"
            onClick={resetControls}
            title="重置"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={copyCss}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
          >
            {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5 text-muted-foreground" />}
            {copied ? "已复制" : "CSS"}
          </button>
        </div>
      </header>

      {/* Main body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {view === "hero" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Left: AI Product Landing Hero with live Roman + Italic composer */}
            <div className="col-span-8 flex min-w-0 flex-col justify-between rounded-lg border bg-card p-5">
              {/* Mini nav */}
              <div className="flex items-center justify-between border-b pb-3 text-xs">
                <span className="text-lg leading-none" style={{ fontFamily: FONT_FAMILY }}>
                  Aether <span className="italic">Lab</span>
                </span>
                <div className="flex items-center gap-4 text-muted-foreground">
                  <span>Research</span>
                  <span>Journal</span>
                  <span>Pricing</span>
                  <button
                    type="button"
                    className="rounded-full bg-foreground px-3 py-1 text-[11px] font-medium text-background"
                  >
                    Try Aether
                  </button>
                </div>
              </div>

              {/* Hero Display Title */}
              <div className="my-auto space-y-3 py-3">
                <div className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-2.5 py-0.5 text-[11px] text-muted-foreground">
                  <Sparkles className="size-3" />
                  <span>400 Regular + 400 Italic · {heroSize}px Display</span>
                </div>

                <h1
                  className="leading-[1.04] tracking-[-0.015em] text-foreground"
                  style={{ fontFamily: FONT_FAMILY, fontSize: heroSize }}
                >
                  {prefix}{" "}
                  <span className={cn(italicEmphasis && "italic")}>{emphasis}</span>
                </h1>

                <p className="max-w-xl text-[13.5px] leading-[1.6] text-muted-foreground">
                  窄高身姿与高对比衬线让大号标题自带杂志优雅感；正文与按钮保持干净无衬线，中英混排层次分明。
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-foreground px-4 text-xs font-medium text-background"
                  >
                    Start Creating <ArrowUpRight className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-full border bg-background px-3.5 text-xs font-medium"
                  >
                    浏览设计案例
                  </button>
                </div>
              </div>

              {/* Interactive live editor bar */}
              <div className="grid grid-cols-12 items-center gap-2.5 rounded-md border bg-muted/30 p-2.5 text-xs">
                <input
                  type="text"
                  aria-label="编辑正体前半句"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  className="col-span-4 h-7 rounded border bg-background px-2 text-xs outline-none focus:border-ring"
                  placeholder="正体前缀"
                />
                <input
                  type="text"
                  aria-label="编辑斜体强调词"
                  value={emphasis}
                  onChange={(e) => setEmphasis(e.target.value)}
                  className="col-span-4 h-7 rounded border bg-background px-2 text-xs italic outline-none focus:border-ring"
                  placeholder="斜体强调"
                />
                <label className="col-span-4 flex items-center gap-2">
                  <span className="shrink-0 text-[11px] text-muted-foreground">字号</span>
                  <input
                    type="range"
                    min={36}
                    max={72}
                    step={2}
                    value={heroSize}
                    onChange={(e) => setHeroSize(Number(e.target.value))}
                    className="h-1.5 flex-1 cursor-pointer accent-foreground"
                  />
                  <span className="w-8 text-right text-[11px] font-semibold tabular-nums">{heroSize}px</span>
                </label>
              </div>
            </div>

            {/* Right: Italic glyph beauty + numerals + spec table + code */}
            <div className="col-span-4 flex min-w-0 flex-col justify-between gap-3">
              {/* Regular vs Italic glyph contrast */}
              <div className="rounded-lg border bg-card p-4">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-medium">Regular 400 vs Italic 400</span>
                  <span>高对比窄身</span>
                </div>
                <div className="space-y-1" style={{ fontFamily: FONT_FAMILY }}>
                  <div className="truncate text-[32px] leading-tight">
                    Aa Bb Gg Qq &amp; 0123456789
                  </div>
                  <div className="truncate text-[32px] leading-tight italic text-foreground/90">
                    Aa Bb Gg Qq &amp; 0123456789
                  </div>
                </div>
                <div className="mt-2 border-t pt-2 text-[11.5px] text-muted-foreground">
                  标点与数字：
                  <span className="ml-1 text-base text-foreground" style={{ fontFamily: FONT_FAMILY }}>
                    “Elegance” — $290 · 98.4% · № 07
                  </span>
                </div>
              </div>

              {/* Usage guideline table */}
              <div className="flex-1 rounded-lg border bg-card p-3.5">
                <div className="mb-2 text-xs font-semibold">场景适配表（单字重 400）</div>
                <table className="w-full text-left text-[11.5px]">
                  <thead>
                    <tr className="border-b text-[10.5px] text-muted-foreground">
                      <th className="pb-1.5 font-medium">Role</th>
                      <th className="pb-1.5 font-medium">Size</th>
                      <th className="pb-1.5 text-right font-medium">建议</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {SPEC_ROWS.map((r) => (
                      <tr key={r.role}>
                        <td className="py-1.5 font-medium">{r.role}</td>
                        <td className="py-1.5 tabular-nums text-muted-foreground">{r.size}</td>
                        <td className="py-1.5 text-right">
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 text-[10.5px] font-medium",
                              r.fit === "避免"
                                ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
                            )}
                          >
                            {r.fit}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Code snippet */}
              <div className="rounded-lg border bg-muted/40 px-3 py-2 text-[11px]">
                <code className="block truncate" style={{ fontFamily: MONO_FALLBACK }}>
                  import &apos;@fontsource/instrument-serif/400-italic.css&apos;;
                </code>
              </div>
            </div>
          </div>
        )}

        {view === "scale" && (
          <div className="flex h-full flex-col justify-between rounded-lg border bg-card p-5">
            <div className="flex items-center justify-between border-b pb-2.5">
              <span className="text-xs font-semibold">大字号展示阶梯（36px – 72px · 正斜混排）</span>
              <span className="text-[11px] text-muted-foreground">仅 400 字重，专攻 28px+ 展示标题</span>
            </div>

            <div className="my-auto space-y-3 py-2">
              {[
                { px: 72, roman: "Design", it: "with restraint." },
                { px: 56, roman: "The editorial voice of", it: "modern AI." },
                { px: 44, roman: "Condensed elegance for", it: "landing heroes." },
                { px: 36, roman: "Issue 04 —", it: "Letters, Rhythm & Silence" },
              ].map((row) => (
                <div key={row.px} className="flex items-baseline gap-4 border-b border-border/50 pb-2 last:border-b-0">
                  <span className="w-12 shrink-0 text-[11px] font-medium text-muted-foreground tabular-nums">
                    {row.px}px
                  </span>
                  <div
                    className="min-w-0 flex-1 truncate leading-[1.06]"
                    style={{ fontFamily: FONT_FAMILY, fontSize: row.px }}
                  >
                    {row.roman} <span className={cn(italicEmphasis && "italic")}>{row.it}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t pt-2.5 text-xs text-muted-foreground">
              <span>搭配建议：标题 Instrument Serif + 正文 Inter / Geist / 思源黑体</span>
              <code style={{ fontFamily: MONO_FALLBACK }}>font-family: &apos;Instrument Serif&apos;, serif;</code>
            </div>
          </div>
        )}

        {view === "cards" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Editorial feature cards */}
            <div className="col-span-8 grid grid-cols-2 gap-4">
              {[
                {
                  tag: "Case Study · 01",
                  titleA: "A quieter way to",
                  titleB: "read the web.",
                  body: "卡片标题用 32px Instrument Serif，说明与操作按钮回归 13px 无衬线，既保留产品清晰度又拉高品牌记忆点。",
                  cta: "Explore Story",
                },
                {
                  tag: "Manifesto · 02",
                  titleA: "Tools built for",
                  titleB: "deep focus.",
                  body: "在深色卡片或高留白画廊中，Instrument Serif 的锐利衬线终端与斜体曲线极具视觉张力。",
                  cta: "Read Essay",
                  darkCard: true,
                },
              ].map((card) => (
                <div
                  key={card.tag}
                  className={cn(
                    "flex flex-col justify-between rounded-lg border p-5",
                    card.darkCard
                      ? "border-neutral-800 bg-neutral-950 text-neutral-50"
                      : "border-border bg-card text-card-foreground",
                  )}
                >
                  <div className="space-y-2.5">
                    <div
                      className={cn(
                        "text-[11px] font-medium uppercase tracking-wider",
                        card.darkCard ? "text-neutral-400" : "text-muted-foreground",
                      )}
                    >
                      {card.tag}
                    </div>
                    <h3 className="text-[36px] leading-[1.08]" style={{ fontFamily: FONT_FAMILY }}>
                      {card.titleA} <span className="italic">{card.titleB}</span>
                    </h3>
                    <p
                      className={cn(
                        "text-[13px] leading-[1.6]",
                        card.darkCard ? "text-neutral-300" : "text-muted-foreground",
                      )}
                    >
                      {card.body}
                    </p>
                  </div>
                  <div className="pt-4">
                    <button
                      type="button"
                      className={cn(
                        "inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-medium",
                        card.darkCard
                          ? "bg-white text-neutral-950"
                          : "bg-foreground text-background",
                      )}
                    >
                      {card.cta} <ArrowUpRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Honest boundary notice: Display vs Small body */}
            <div className="col-span-4 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>字号适用边界实测</span>
                </div>

                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3">
                  <div className="mb-1 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-400">
                    ✓ 推荐：32px+ 标题与引语
                  </div>
                  <div className="text-[32px] leading-tight" style={{ fontFamily: FONT_FAMILY }}>
                    Editorial <span className="italic">Clarity</span>
                  </div>
                </div>

                <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
                  <div className="mb-1 text-[10.5px] font-semibold text-amber-700 dark:text-amber-400">
                    ✕ 不建议：13px 以下密排正文
                  </div>
                  <p className="text-[13px] leading-relaxed text-foreground/80" style={{ fontFamily: FONT_FAMILY }}>
                    Instrument Serif is condensed with very thin hairlines; setting dense paragraphs at 12–13px causes
                    shimmering and lowers scan speed compared to Newsreader or Inter.
                  </p>
                </div>
              </div>

              <p className="border-t pt-2.5 text-xs leading-relaxed text-muted-foreground">
                结论：把 Instrument Serif 留给 <strong className="text-foreground">Hero 大字、章节标题、引语卡</strong>，正文交回无衬线或光学衬线。
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
