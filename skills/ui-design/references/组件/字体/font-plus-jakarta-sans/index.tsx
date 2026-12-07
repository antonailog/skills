// 来源：https://fonts.google.com/specimen/Plus+Jakarta+Sans ｜ 许可证：SIL OFL 1.1（@fontsource-variable/plus-jakarta-sans@5.3.0）
// 移植说明：自建 1500×560 字体样张迷你应用框；字体经本地 @fontsource-variable/plus-jakarta-sans 离线加载，仅作用于 Demo 容器内。

import { useState, type CSSProperties } from "react";
import { ArrowRight, Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./fonts";

const FONT_FAMILY = "'Plus Jakarta Sans Variable', sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const VIEWS = [
  { key: "overview", label: "综合样张" },
  { key: "hierarchy", label: "标题与正文对照" },
  { key: "landing", label: "落地页界面" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const WEIGHTS = [200, 300, 400, 500, 600, 700, 800] as const;

const PLANS = [
  { plan: "Starter", seats: "5 members", storage: "50 GB", price: "$19/mo", badge: "Popular" },
  { plan: "Studio", seats: "25 members", storage: "500 GB", price: "$79/mo", badge: "Best Value" },
  { plan: "Scale", seats: "Unlimited", storage: "5 TB", price: "$249/mo", badge: "SLA 99.9%" },
];

export default function FontPlusJakartaSansDemo() {
  const [view, setView] = useState<ViewKey>("overview");
  const [sampleText, setSampleText] = useState("Warm geometric clarity for modern brands — 温润友好的现代无衬线");
  const [headingWeight, setHeadingWeight] = useState(700);
  const [bodyWeight, setBodyWeight] = useState(400);
  const [italic, setItalic] = useState(false);
  const [copied, setCopied] = useState(false);

  const heroStyle: CSSProperties = {
    fontWeight: headingWeight,
    fontStyle: italic ? "italic" : "normal",
  };

  const resetControls = () => {
    setSampleText("Warm geometric clarity for modern brands — 温润友好的现代无衬线");
    setHeadingWeight(700);
    setBodyWeight(400);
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
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-extrabold text-white">
              Pj
            </span>
            <div className="leading-tight">
              <div className="text-xs font-bold tracking-tight">Plus Jakarta Sans</div>
              <div className="text-[11px] text-muted-foreground">Tokotype · wght 200–800 · SIL OFL</div>
            </div>
          </div>
          <VariantTabs items={VIEWS} value={view} onChange={setView} ariaLabel="Plus Jakarta Sans 样张视图" />
        </div>

        <div className="flex items-center gap-1.5">
          <div className="hidden items-center gap-1 rounded-md border bg-background px-2 py-0.5 text-[11px] sm:flex">
            <span className="text-muted-foreground">标题</span>
            {[600, 700, 800].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setHeadingWeight(w)}
                className={cn(
                  "cursor-pointer rounded px-1.5 py-0.5 font-semibold transition-colors",
                  headingWeight === w ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {w}
              </button>
            ))}
          </div>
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
            {/* Left: Friendly geometric specimen + interactive controls */}
            <div className="col-span-7 flex min-w-0 flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold uppercase tracking-wider">Geometric Humanist · 实时试打</span>
                  <span className="tabular-nums">
                    Heading {headingWeight} / Body {bodyWeight}
                  </span>
                </div>

                <input
                  type="text"
                  aria-label="编辑 Plus Jakarta Sans 试打文本"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  style={heroStyle}
                  className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-[30px] leading-[1.18] tracking-[-0.02em] text-foreground outline-none transition-colors hover:border-border focus:border-ring focus:bg-muted/30"
                />

                <div className="grid grid-cols-2 gap-3 border-t pt-2.5">
                  <p
                    className="text-[13.5px] leading-[1.6] text-foreground/90"
                    style={{ fontWeight: bodyWeight, fontStyle: italic ? "italic" : "normal" }}
                  >
                    Open counters, generous x-height, and subtly softened geometric terminals make Plus Jakarta Sans feel
                    approachable for consumer apps, marketing heroes, and modern brand systems.
                  </p>
                  <p className="text-[13.5px] leading-[1.65] text-muted-foreground" style={{ fontWeight: bodyWeight }}>
                    相比冷静理性的 Inter 与锐利极简的 Geist，Plus Jakarta Sans 起落笔更圆润舒展，在 600–800 营销大标题与 400–500 正文间呈现出温暖亲和的品牌气质。
                  </p>
                </div>
              </div>

              {/* Dual weight sliders */}
              <div className="grid grid-cols-2 gap-4 rounded-md border bg-muted/30 p-3">
                <label className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">标题字重 (200–800)</span>
                    <span className="font-bold tabular-nums">{headingWeight}</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={800}
                    step={10}
                    value={headingWeight}
                    onChange={(e) => setHeadingWeight(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-indigo-600"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-muted-foreground">正文字重 (200–800)</span>
                    <span className="font-bold tabular-nums">{bodyWeight}</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={800}
                    step={10}
                    value={bodyWeight}
                    onChange={(e) => setBodyWeight(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-indigo-600"
                  />
                </label>
              </div>

              {/* Numerals, glyphs & punctuation */}
              <div className="flex items-center justify-between gap-2 border-t pt-2.5 text-xs">
                <div className="truncate">
                  <span className="font-bold tracking-tight tabular-nums">0123456789</span>
                  <span className="mx-2 text-muted-foreground">·</span>
                  <span className="font-semibold">Aa Bb Gg Qq Rr</span>
                  <span className="mx-2 text-muted-foreground">·</span>
                  <span className="text-muted-foreground">“圆润切口” · $19.00 · 98.6% · ?!&amp;</span>
                </div>
                <span className="shrink-0 rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-indigo-700 dark:text-indigo-300">
                  200–800 可变
                </span>
              </div>
            </div>

            {/* Right: Product hero card + pricing table + snippet */}
            <div className="col-span-5 flex min-w-0 flex-col justify-between gap-3">
              <div className="rounded-lg border bg-gradient-to-br from-indigo-50/70 via-background to-amber-50/50 p-4 dark:from-indigo-950/35 dark:via-card dark:to-amber-950/20">
                <div className="inline-flex items-center gap-1 rounded-full bg-indigo-600/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                  <Sparkles className="size-3" />
                  <span>New Release 2.4</span>
                </div>
                <h3 className="mt-2 text-xl leading-snug font-extrabold tracking-[-0.025em]">
                  Craft joyful workflows your team loves.
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  轻松优雅的产品着陆页标题与圆润胶囊按钮，天然适配 C 端与协作工具。
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-indigo-600 px-4 text-xs font-semibold text-white"
                  >
                    Get Started Free <ArrowRight className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-full border bg-background px-3.5 text-xs font-semibold"
                  >
                    预约演示
                  </button>
                </div>
              </div>

              {/* Pricing table */}
              <div className="flex-1 rounded-lg border bg-card p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold">Plan Comparison · 表格样张</span>
                  <span className="text-[11px] text-muted-foreground">Billed annually</span>
                </div>
                <table className="w-full text-left text-[11.5px] tabular-nums">
                  <thead>
                    <tr className="border-b text-[10.5px] text-muted-foreground">
                      <th className="pb-1.5 font-semibold">Tier</th>
                      <th className="pb-1.5 font-semibold">Seats</th>
                      <th className="pb-1.5 font-semibold">Storage</th>
                      <th className="pb-1.5 text-right font-semibold">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {PLANS.map((p) => (
                      <tr key={p.plan}>
                        <td className="py-1.5 font-bold">{p.plan}</td>
                        <td className="py-1.5 text-muted-foreground">{p.seats}</td>
                        <td className="py-1.5 text-muted-foreground">{p.storage}</td>
                        <td className="py-1.5 text-right font-bold">{p.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Code snippet */}
              <div className="rounded-lg border bg-muted/40 px-3 py-2 text-[11px]">
                <code className="block truncate" style={{ fontFamily: MONO_FALLBACK }}>
                  font-family: &apos;Plus Jakarta Sans Variable&apos;, sans-serif; /* 200–800 */
                </code>
              </div>
            </div>
          </div>
        )}

        {view === "hierarchy" && (
          <div className="grid h-full grid-cols-12 gap-4">
            {/* Weight 200-800 ramp */}
            <div className="col-span-6 flex flex-col justify-between rounded-lg border bg-card p-4">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold">字重阶梯 200 – 800（含斜体）</span>
                  <span className="text-[11px] text-muted-foreground">7 档核心节点</span>
                </div>
                <div className="space-y-2">
                  {WEIGHTS.map((w) => (
                    <div key={w} className="flex items-baseline gap-3 border-b border-border/50 pb-1.5 last:border-b-0">
                      <span className="w-8 shrink-0 text-[11px] text-muted-foreground tabular-nums">{w}</span>
                      <span
                        className="min-w-0 flex-1 truncate text-[17px]"
                        style={{ fontWeight: w, fontStyle: italic ? "italic" : "normal" }}
                      >
                        Friendly geometric harmony — 柔和现代品牌字体
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-md bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                提示：Plus Jakarta Sans 的字重范围是 <strong className="text-foreground">200–800</strong>（无 100/900），标题推荐 700–800，正文推荐 400–500。
              </div>
            </div>

            {/* Heading (600-800) vs Body (400-500) live hierarchy comparison */}
            <div className="col-span-6 flex flex-col justify-between gap-3 rounded-lg border bg-card p-4">
              <div className="text-xs font-bold">标题（600–800）与正文（400–500）组合对照</div>
              <div className="space-y-3">
                {[
                  {
                    tag: "Hero 800 + Body 400",
                    hw: 800,
                    bw: 400,
                    h: "Design without friction.",
                    b: "ExtraBold 800 拉高品牌视觉锚点，搭配 Regular 400 保持长段落轻盈呼吸感，适合消费级首页。",
                  },
                  {
                    tag: "Section 700 + Body 400",
                    hw: 700,
                    bw: 400,
                    h: "Built for collaborative studios 协作空间",
                    b: "Bold 700 是最均衡的卡片与栏目标题字重，中英混排节奏紧凑自然。",
                  },
                  {
                    tag: "UI Label 600 + Body 500",
                    hw: 600,
                    bw: 500,
                    h: "Workspace Preferences & Notifications",
                    b: "SemiBold 600 搭配 Medium 500 适合设置页、导航栏与高对比交互按钮。",
                  },
                ].map((pair) => (
                  <div key={pair.tag} className="rounded-md border bg-muted/20 p-3">
                    <div className="mb-1 text-[10.5px] font-semibold text-indigo-600 dark:text-indigo-400">{pair.tag}</div>
                    <div
                      className="text-xl leading-snug tracking-[-0.02em]"
                      style={{ fontWeight: pair.hw, fontStyle: italic ? "italic" : "normal" }}
                    >
                      {pair.h}
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground" style={{ fontWeight: pair.bw }}>
                      {pair.b}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === "landing" && (
          <div className="flex h-full flex-col justify-between rounded-lg border bg-card p-4">
            {/* Mini SaaS Navbar */}
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-6">
                <span className="text-sm font-extrabold tracking-tight">Lumina Studio</span>
                <nav className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
                  <span className="text-foreground">Product</span>
                  <span>Templates</span>
                  <span>Pricing</span>
                  <span>文档中心</span>
                </nav>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" className="h-7 rounded-full px-3 text-xs font-semibold text-muted-foreground">
                  Sign in
                </button>
                <button type="button" className="h-7 rounded-full bg-indigo-600 px-3.5 text-xs font-semibold text-white">
                  Start Free Trial
                </button>
              </div>
            </div>

            {/* Center Hero + Feature cards */}
            <div className="grid grid-cols-12 items-center gap-6 py-3">
              <div className="col-span-7 space-y-3">
                <span className="inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
                  Trusted by 14,000+ creative teams
                </span>
                <h1
                  className="text-[36px] leading-[1.12] font-extrabold tracking-[-0.03em]"
                  style={{ fontStyle: italic ? "italic" : "normal" }}
                >
                  Turn rough ideas into warm, human interfaces.
                </h1>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                  用富有亲和力的几何无衬线承载你的品牌故事：从 Hero 标语、功能卡片到数据看板，一套字族贯穿全站视觉语言。
                </p>
                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-bold text-background"
                  >
                    Create Workspace <ArrowRight className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold"
                  >
                    探索 120+ 模板
                  </button>
                </div>
              </div>

              <div className="col-span-5 space-y-2.5">
                {[
                  { title: "Instant Brand Kits", desc: "一键同步标题 700/800 与正文 400 字重阶梯。", stat: "4.9/5" },
                  { title: "Bilingual Rhythm", desc: "圆润拉丁骨架搭配现代黑体中文，视觉重心平顺。", stat: "68ms" },
                  { title: "Self-Hosted WOFF2", desc: "内置离线可变字库，零外链依赖，秒开首屏。", stat: "OFL 1.1" },
                ].map((card) => (
                  <div key={card.title} className="flex items-start justify-between gap-3 rounded-lg border bg-muted/25 p-3">
                    <div>
                      <div className="text-xs font-bold">{card.title}</div>
                      <div className="mt-0.5 text-[12px] text-muted-foreground">{card.desc}</div>
                    </div>
                    <span className="shrink-0 rounded-md bg-background px-2 py-0.5 text-[11px] font-bold tabular-nums shadow-2xs">
                      {card.stat}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom bar */}
            <div className="flex items-center justify-between border-t pt-2.5 text-[11px] text-muted-foreground">
              <span>@fontsource-variable/plus-jakarta-sans · wght 200–800</span>
              <code style={{ fontFamily: MONO_FALLBACK }}>font-family: &apos;Plus Jakarta Sans Variable&apos;, sans-serif;</code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
