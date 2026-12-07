// 来源：https://fonts.google.com/specimen/Fraunces ｜ 许可证：全套 SIL OFL 1.1（@fontsource-variable/fraunces@5.3.0、@fontsource-variable/newsreader@5.3.0、@fontsource-variable/noto-serif-sc@5.3.1、@fontsource/ibm-plex-mono@5.3.0）
// 移植说明：自建 1500×560 编辑部深度阅读字体搭配样张框；离线加载四套字库，仅通过容器内 CSS 变量与行内样式生效，不污染全局字体。

import { useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  Copy,
  FileText,
  Quote,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";
import "./fonts";

const FONT_DISPLAY = "'Fraunces Variable', 'Noto Serif SC Variable', serif";
const FONT_SERIF = "'Newsreader Variable', 'Noto Serif SC Variable', serif";
const FONT_MONO = "'IBM Plex Mono', monospace";
const UI_SANS = "ui-sans-serif, system-ui, -apple-system, 'PingFang SC', sans-serif";

const VIEWS = [
  { key: "magazine", label: "杂志与深度报告" },
  { key: "scale", label: "字阶与标点" },
  { key: "fragments", label: "界面片段与代码栈" },
] as const;

type ViewKey = (typeof VIEWS)[number]["key"];

const FRAUNCES_PRESETS = [
  { key: "sharp", label: "古典锋利", soft: 0, wonk: 0, opsz: 72 },
  { key: "editorial", label: "刊物暖调", soft: 55, wonk: 1, opsz: 96 },
  { key: "plush", label: "饱满软衬线", soft: 100, wonk: 1, opsz: 120 },
] as const;

type PresetKey = (typeof FRAUNCES_PRESETS)[number]["key"];

const ARTICLES = [
  {
    id: "essay",
    tag: "FEATURE ESSAY · 深度特稿",
    issue: "VOL. 14 · NO. 09",
    date: "2026-11-25",
    readTime: "12 MIN READ",
    words: "4,860 字",
    enTitleLead: "The Architecture of ",
    enTitleItalic: "Quiet",
    enTitleTail: " Reading",
    zhTitle: "深度阅读的排版秩序：当软衬线大标题遇见克制的宋体正文",
    deck: "A typographic system built for longform essays, research monographs, and bilingual journalism — balancing expressive display contrast with effortless screen legibility.",
    col1: "真正耐读的数字刊物，往往不在色彩上喧哗，而依靠字体的声部配合。Fraunces 以四轴可变软衬线建立封面级辨识度，让大字号标题保有铅字印刷般的温度与雕塑感；当视线落入正文，Newsreader 与思源宋体无缝接棒，横细竖粗的比例克制沉稳，即使连续阅读三千字也不觉疲惫。",
    col2: "In bilingual interfaces, optical harmony matters more than mechanical alignment. Pairing Newsreader's 14pt optical cut with Noto Serif SC (weight 400) keeps Latin x-height and Chinese center-of-gravity on a steady baseline, while IBM Plex Mono anchors footnotes, timestamps, and tabular data with crisp engineering clarity.",
    quote: "“Good typography is like a crystal goblet — until the headline arrives, where a touch of warmth invites the reader to stay.”",
    quoteZh: "「好的正文排版如水晶酒杯般透明，而好的刊头衬线则像纸页折痕，让读者愿意停下来细读。」",
    quoteBy: "— Editorial Type System Notes, §3.2",
    footnote: "1. 数据基于 2026 年 11 月内部可读性测试（n = 1,420 篇双语长文，62ch 栏宽，1.72 行距）。",
  },
  {
    id: "report",
    tag: "RESEARCH MONOGRAPH · 行业调研",
    issue: "REPORT #2026-Q4",
    date: "2026-11-18",
    readTime: "18 MIN READ",
    words: "7,240 字",
    enTitleLead: "Signals in ",
    enTitleItalic: "Long-Horizon",
    enTitleTail: " AI Tools",
    zhTitle: "长周期 AI 研究工作流调研：高密度信息界面的视觉减负",
    deck: "How research teams structure multi-source synthesis, citation graphs, and analytical tables without succumbing to dashboard fatigue.",
    col1: "当研究报告动辄超过五千字、夹杂大量引文与指标对比时，纯无衬线字体容易在长段落中产生视觉粘连。引入思源宋体承担论述主干、Newsreader 处理英文术语与文献标题，能自然拉开「叙事层」与「数据层」的层次，让读者一眼分辨观点推演与量化证据。",
    col2: "Quantitative verification demands uncompromising precision. Every citation key, confidence interval (95% CI: 0.84–0.91), and token latency table is set in IBM Plex Mono so numerals align vertically without visual jitter across light and dark reading surfaces.",
    quote: "“Clarity in synthesis comes from separating narrative rhythm from empirical telemetry.”",
    quoteZh: "「综合研究的清晰感，源于让叙事节奏与量化指标各司其职、互不抢戏。」",
    quoteBy: "— Q4 Research Benchmarks, Table 4",
    footnote: "1. 样本覆盖 38 家 AI 产品团队的知识库与深度报告模板，采用双盲阅读完成度评估。",
  },
] as const;

const BENCHMARK_ROWS = [
  { metric: "长文完读率", label: "Completion", baseline: "61.4%", current: "78.9%", delta: "+17.5%" },
  { metric: "中英扫视速度", label: "Scan WPM", baseline: "312", current: "368", delta: "+17.9%" },
  { metric: "引文定位耗时", label: "Cite Lookup", baseline: "4.8s", current: "2.1s", delta: "-56.2%" },
  { metric: "视觉疲劳评分", label: "Strain (1–5)", baseline: "3.20", current: "1.65", delta: "-48.4%" },
] as const;

const SCALE_STEPS = [
  {
    role: "Display · Fraunces + 思源宋体",
    spec: "38px / 600 / -0.025em",
    font: FONT_DISPLAY,
    size: 36,
    weight: 600,
    tracking: "-0.025em",
    sample: "Crafted for Deep Reading · 编辑部刊头",
  },
  {
    role: "Section H1 · Fraunces Italic",
    spec: "26px / 500i / -0.015em",
    font: FONT_DISPLAY,
    size: 26,
    weight: 500,
    italic: true,
    tracking: "-0.015em",
    sample: "Essays, Monographs & Field Notes — 专栏导语",
  },
  {
    role: "Subheading · Newsreader + 思源宋体",
    spec: "20px / 600 / -0.01em",
    font: FONT_SERIF,
    size: 20,
    weight: 600,
    tracking: "-0.01em",
    sample: "Optical Harmony in Bilingual Serif Systems · 双语衬线节奏",
  },
  {
    role: "Body Copy · Newsreader + 思源宋体",
    spec: "15px / 400 / lh 1.75",
    font: FONT_SERIF,
    size: 15,
    weight: 400,
    tracking: "0em",
    sample: "屏幕长文阅读要求字怀舒展、重心一致：Newsreader 在 15px 下收锋清晰，与思源宋体 400 字重天然契合。",
  },
  {
    role: "Metadata & Code · IBM Plex Mono",
    spec: "12px / 500 / tabular-nums",
    font: FONT_MONO,
    size: 12,
    weight: 500,
    tracking: "0.02em",
    sample: "ISS-2026-1125 · P99: 14.8ms · Δ +17.5% · fn(opsz) => 14..72",
  },
] as const;

const CSS_SNIPPET = `:root {
  --font-display: 'Fraunces Variable', 'Noto Serif SC Variable', serif;
  --font-serif:   'Newsreader Variable', 'Noto Serif SC Variable', serif;
  --font-mono:    'IBM Plex Mono', monospace;
}

.editorial-headline {
  font-family: var(--font-display);
  font-variation-settings: "opsz" 96, "SOFT" 55, "WONK" 1;
}`;

export default function PairEditorialReadingDemo() {
  const [view, setView] = useState<ViewKey>("magazine");
  const [articleId, setArticleId] = useState<(typeof ARTICLES)[number]["id"]>("essay");
  const [presetKey, setPresetKey] = useState<PresetKey>("editorial");
  const [bodySize, setBodySize] = useState<14 | 16>(14);
  const [bookmarked, setBookmarked] = useState(false);
  const [copiedStack, setCopiedStack] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Interactive specimen controls for the Scale tab
  const [customText, setCustomText] = useState(
    "Slow Journalism & 深度长文 — Typography with enduring rhythm 2026",
  );
  const [soft, setSoft] = useState(55);
  const [wonk, setWonk] = useState(1);
  const [serifWeight, setSerifWeight] = useState(400);

  const preset = FRAUNCES_PRESETS.find((p) => p.key === presetKey) ?? FRAUNCES_PRESETS[1];
  const article = ARTICLES.find((a) => a.id === articleId) ?? ARTICLES[0];

  const displayVariation = `"opsz" ${preset.opsz}, "SOFT" ${preset.soft}, "WONK" ${preset.wonk}`;

  const containerVars = {
    "--pair-ed-display": FONT_DISPLAY,
    "--pair-ed-serif": FONT_SERIF,
    "--pair-ed-mono": FONT_MONO,
    fontFamily: FONT_SERIF,
  } as CSSProperties;

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setter(true);
    window.setTimeout(() => setter(false), 1500);
  };

  return (
    <div
      className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground"
      style={containerVars}
    >
      {/* Top Specimen Toolbar */}
      <header
        className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2"
        style={{ fontFamily: UI_SANS }}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex size-7 items-center justify-center rounded-md bg-stone-900 text-sm font-semibold text-amber-50 dark:bg-stone-100 dark:text-stone-950"
              style={{
                fontFamily: FONT_DISPLAY,
                fontVariationSettings: '"opsz" 72, "SOFT" 70, "WONK" 1',
              }}
            >
              Ed
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold tracking-tight">编辑部深度阅读套</div>
              <div
                className="text-[10.5px] text-muted-foreground"
                style={{ fontFamily: FONT_MONO }}
              >
                Fraunces + Newsreader + 思源宋体 + IBM Plex Mono
              </div>
            </div>
          </div>

          <VariantTabs
            items={VIEWS}
            value={view}
            onChange={setView}
            ariaLabel="编辑部深度阅读套视图"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {view === "magazine" && (
            <>
              <div className="hidden items-center rounded-md border bg-background p-0.5 lg:inline-flex">
                {FRAUNCES_PRESETS.map((p) => {
                  const active = p.key === presetKey;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => {
                        setPresetKey(p.key);
                        setSoft(p.soft);
                        setWonk(p.wonk);
                      }}
                      className={cn(
                        "cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors",
                        active
                          ? "bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-950"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setBodySize((s) => (s === 14 ? 16 : 14))}
                className="inline-flex h-7 cursor-pointer items-center rounded-md border bg-background px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
                style={{ fontFamily: FONT_MONO }}
                title="切换正文字号"
              >
                {bodySize}px
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => copyText(CSS_SNIPPET, setCopiedStack)}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            {copiedStack ? (
              <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3.5 text-muted-foreground" />
            )}
            <span>{copiedStack ? "已复制字体栈" : "复制 CSS"}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      {view === "magazine" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto bg-[#FCFBF8] lg:grid-cols-[minmax(0,1fr)_390px] dark:bg-[#141312]">
          {/* Left: Magazine / Longform Reading Pane */}
          <article className="flex min-h-0 flex-col justify-between border-b border-stone-200/80 px-7 py-5 lg:border-r lg:border-b-0 dark:border-stone-800">
            <div>
              {/* Masthead Strip */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-stone-300/80 pb-2 dark:border-stone-700/80">
                <div
                  className="flex items-center gap-2.5 text-[11px] font-medium tracking-wider text-stone-600 uppercase dark:text-stone-400"
                  style={{ fontFamily: FONT_MONO }}
                >
                  <span className="font-semibold text-amber-800 dark:text-amber-300">
                    {article.tag}
                  </span>
                  <span>·</span>
                  <span>{article.issue}</span>
                  <span>·</span>
                  <span>{article.date}</span>
                </div>

                <div className="flex items-center gap-1">
                  {ARTICLES.map((item) => {
                    const active = item.id === article.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setArticleId(item.id)}
                        className={cn(
                          "cursor-pointer rounded px-2 py-0.5 text-[11px] transition-colors",
                          active
                            ? "bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-950"
                            : "text-stone-600 hover:bg-stone-200/70 dark:text-stone-400 dark:hover:bg-stone-800",
                        )}
                        style={{ fontFamily: FONT_MONO }}
                      >
                        {item.id === "essay" ? "特稿 01" : "调研 02"}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fraunces Cover Headline + Noto Serif SC Subtitle */}
              <h1
                className="text-[32px] leading-[1.12] font-semibold tracking-[-0.025em] text-stone-950 lg:text-[36px] dark:text-stone-50"
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontOpticalSizing: "none",
                  fontVariationSettings: displayVariation,
                }}
              >
                {article.enTitleLead}
                <em className="font-normal italic text-amber-900 dark:text-amber-300">
                  {article.enTitleItalic}
                </em>
                {article.enTitleTail}
              </h1>
              <h2
                className="mt-1.5 text-[17px] leading-snug font-semibold text-stone-800 dark:text-stone-200"
                style={{ fontFamily: FONT_DISPLAY }}
              >
                {article.zhTitle}
              </h2>
              <p
                className="mt-2 text-[13.5px] leading-relaxed italic text-stone-600 dark:text-stone-400"
                style={{ fontFamily: FONT_SERIF }}
              >
                {article.deck}
              </p>

              {/* Two-column Bilingual Body */}
              <div
                className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2"
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: `${bodySize}px`,
                  lineHeight: 1.72,
                }}
              >
                <p className="text-stone-800 dark:text-stone-200">
                  <span
                    className="float-left mr-2 mt-0.5 text-[32px] leading-[0.9] font-semibold text-amber-900 dark:text-amber-300"
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontVariationSettings: displayVariation,
                    }}
                  >
                    {article.col1.slice(0, 1)}
                  </span>
                  {article.col1.slice(1)}
                </p>
                <p className="text-stone-700 dark:text-stone-300">{article.col2}</p>
              </div>

              {/* Pull Quote */}
              <blockquote className="mt-4 border-l-2 border-amber-800/70 bg-stone-100/80 px-4 py-2.5 dark:border-amber-300/60 dark:bg-stone-900/70">
                <p
                  className="text-[14px] leading-snug italic text-stone-900 dark:text-stone-100"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  {article.quote}
                </p>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <span
                    className="text-[12.5px] text-stone-700 dark:text-stone-300"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {article.quoteZh}
                  </span>
                  <cite
                    className="text-[10.5px] not-italic text-stone-500 dark:text-stone-400"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    {article.quoteBy}
                  </cite>
                </div>
              </blockquote>
            </div>

            {/* Footnote & Editorial Action Bar */}
            <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/80 pt-2.5 dark:border-stone-800">
              <p className="text-[11.5px] text-stone-500 dark:text-stone-400">
                <span className="mr-1.5 font-medium" style={{ fontFamily: FONT_MONO }}>
                  [1]
                </span>
                {article.footnote.slice(3)}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBookmarked((b) => !b)}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-colors",
                    bookmarked
                      ? "border-amber-800 bg-amber-900 text-amber-50 dark:border-amber-300 dark:bg-amber-300 dark:text-stone-950"
                      : "border-stone-300 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200",
                  )}
                  style={{ fontFamily: FONT_MONO }}
                >
                  <Bookmark className={cn("size-3", bookmarked && "fill-current")} />
                  <span>{bookmarked ? "SAVED" : "BOOKMARK"}</span>
                </button>
              </div>
            </footer>
          </article>

          {/* Right: IBM Plex Mono Metadata, Data Table & Code Panel */}
          <aside className="flex min-h-0 flex-col justify-between gap-3 bg-stone-50/70 px-5 py-4 dark:bg-stone-950/50">
            {/* Role Legend + Issue Telemetry */}
            <div className="rounded-lg border border-stone-200/90 bg-white/90 p-3 dark:border-stone-800 dark:bg-stone-900/75">
              <div className="flex items-center justify-between">
                <span
                  className="text-[10.5px] font-semibold tracking-wider text-stone-500 uppercase dark:text-stone-400"
                  style={{ fontFamily: FONT_MONO }}
                >
                  ISSUE TELEMETRY · 刊物元数据
                </span>
                <span
                  className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-300"
                  style={{ fontFamily: FONT_MONO }}
                >
                  {article.readTime}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-stone-200/70 pt-2.5 dark:border-stone-800">
                <div>
                  <div
                    className="text-[10px] text-stone-500 dark:text-stone-400"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    DISPLAY
                  </div>
                  <div className="mt-0.5 text-xs font-semibold" style={{ fontFamily: FONT_DISPLAY }}>
                    Fraunces
                  </div>
                  <div
                    className="text-[10px] text-stone-500"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    SOFT {preset.soft}
                  </div>
                </div>
                <div>
                  <div
                    className="text-[10px] text-stone-500 dark:text-stone-400"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    BODY
                  </div>
                  <div className="mt-0.5 text-xs font-semibold leading-tight" style={{ fontFamily: FONT_SERIF }}>
                    Newsreader
                    <span className="block text-[11px] font-normal text-stone-600 dark:text-stone-300">
                      思源宋体
                    </span>
                  </div>
                </div>
                <div>
                  <div
                    className="text-[10px] text-stone-500 dark:text-stone-400"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    MONO
                  </div>
                  <div className="mt-0.5 text-xs font-medium" style={{ fontFamily: FONT_MONO }}>
                    IBM Plex
                  </div>
                  <div
                    className="text-[10px] text-stone-500"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    400 / 500 / 600
                  </div>
                </div>
              </div>
            </div>

            {/* Compact Research Table */}
            <div className="rounded-lg border border-stone-200/90 bg-white/90 p-3 dark:border-stone-800 dark:bg-stone-900/75">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  双语衬线可读性对照表
                </span>
                <span
                  className="text-[10px] text-stone-500"
                  style={{ fontFamily: FONT_MONO }}
                >
                  TABLE 01 · n=1,420
                </span>
              </div>
              <table className="w-full border-collapse text-left text-[11.5px]">
                <thead>
                  <tr
                    className="border-b border-stone-200 text-[10px] uppercase text-stone-500 dark:border-stone-800 dark:text-stone-400"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    <th className="pb-1.5 font-medium">Metric</th>
                    <th className="pb-1.5 text-right font-medium">Base</th>
                    <th className="pb-1.5 text-right font-medium">Paired</th>
                    <th className="pb-1.5 text-right font-medium">Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/70">
                  {BENCHMARK_ROWS.map((row) => (
                    <tr key={row.label}>
                      <td className="py-1.5 pr-2">
                        <div className="font-medium text-stone-800 dark:text-stone-200">
                          {row.metric}
                        </div>
                      </td>
                      <td
                        className="py-1.5 text-right tabular-nums text-stone-500"
                        style={{ fontFamily: FONT_MONO }}
                      >
                        {row.baseline}
                      </td>
                      <td
                        className="py-1.5 text-right font-semibold tabular-nums text-stone-900 dark:text-stone-100"
                        style={{ fontFamily: FONT_MONO }}
                      >
                        {row.current}
                      </td>
                      <td
                        className={cn(
                          "py-1.5 text-right font-medium tabular-nums",
                          row.delta.startsWith("+")
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-amber-800 dark:text-amber-300",
                        )}
                        style={{ fontFamily: FONT_MONO }}
                      >
                        {row.delta}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Embedded Code Snippet in IBM Plex Mono */}
            <div className="rounded-lg border border-stone-200/90 bg-stone-900 p-3 text-stone-100 dark:border-stone-700 dark:bg-stone-950">
              <div className="mb-1.5 flex items-center justify-between">
                <span
                  className="text-[10.5px] text-stone-400"
                  style={{ fontFamily: FONT_MONO }}
                >
                  tokens.css — IBM Plex Mono
                </span>
                <button
                  type="button"
                  onClick={() => copyText(CSS_SNIPPET, setCopiedCode)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-stone-300 transition-colors hover:bg-stone-800"
                  style={{ fontFamily: FONT_MONO }}
                >
                  {copiedCode ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                  <span>{copiedCode ? "COPIED" : "COPY"}</span>
                </button>
              </div>
              <pre
                className="overflow-x-auto text-[10.5px] leading-[1.55]"
                style={{ fontFamily: FONT_MONO }}
              >
                <code>
                  <span className="italic text-stone-400">{"/* Editorial pairing stack */"}</span>
                  {"\n"}
                  <span className="text-amber-300">--font-display</span>
                  {": 'Fraunces', 'Noto Serif SC';\n"}
                  <span className="text-amber-300">--font-serif</span>
                  {":   'Newsreader', 'Noto Serif SC';\n"}
                  <span className="text-amber-300">--font-mono</span>
                  {":    'IBM Plex Mono', monospace;"}
                </code>
              </pre>
            </div>
          </aside>
        </div>
      )}

      {view === "scale" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 overflow-y-auto bg-[#FCFBF8] p-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] dark:bg-[#141312]">
          {/* Left: Type Scale Ladder + Interactive Preview */}
          <div className="flex flex-col gap-4">
            <div className="rounded-lg border border-stone-200 bg-white/90 p-4 dark:border-stone-800 dark:bg-stone-900/70">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span
                  className="text-[11px] font-semibold tracking-wider text-stone-500 uppercase"
                  style={{ fontFamily: FONT_MONO }}
                >
                  LIVE SPECIMEN · 实时联动试打
                </span>
                <div className="flex flex-wrap items-center gap-3 text-[11px]" style={{ fontFamily: FONT_MONO }}>
                  <label className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300">
                    <span>SOFT {soft}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={soft}
                      onChange={(e) => setSoft(Number(e.target.value))}
                      className="h-1 w-16 accent-stone-900 dark:accent-stone-100"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300">
                    <span>正文 {serifWeight}</span>
                    <input
                      type="range"
                      min={200}
                      max={800}
                      step={100}
                      value={serifWeight}
                      onChange={(e) => setSerifWeight(Number(e.target.value))}
                      className="h-1 w-16 accent-stone-900 dark:accent-stone-100"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomText("Slow Journalism & 深度长文 — Typography with enduring rhythm 2026");
                      setSoft(55);
                      setWonk(1);
                      setSerifWeight(400);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border px-1.5 py-0.5 text-[10.5px] text-stone-600 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
                  >
                    <RotateCcw className="size-3" />
                    <span>重置</span>
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                aria-label="自定义样张文本"
                className="w-full rounded-md border border-stone-200 bg-stone-50/70 px-3 py-1.5 text-xs text-stone-800 outline-none focus:border-stone-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
                style={{ fontFamily: UI_SANS }}
              />

              <div className="mt-3 space-y-2">
                <div
                  className="truncate text-[28px] leading-tight font-semibold text-stone-950 dark:text-stone-50"
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontVariationSettings: `"opsz" 96, "SOFT" ${soft}, "WONK" ${wonk}`,
                  }}
                >
                  {customText || "输入任意中英文句子试看搭配效果"}
                </div>
                <div
                  className="text-[15px] leading-relaxed text-stone-700 dark:text-stone-300"
                  style={{ fontFamily: FONT_SERIF, fontWeight: serifWeight }}
                >
                  {customText || "输入任意中英文句子试看搭配效果"}
                </div>
              </div>
            </div>

            {/* Scale Steps */}
            <div className="divide-y divide-stone-200/80 rounded-lg border border-stone-200 bg-white/90 px-4 dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900/70">
              {SCALE_STEPS.map((step) => (
                <div key={step.role} className="py-2.5">
                  <div
                    className="mb-0.5 flex items-center justify-between text-[10.5px] text-stone-500 dark:text-stone-400"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    <span>{step.role}</span>
                    <span>{step.spec}</span>
                  </div>
                  <div
                    className="truncate text-stone-900 dark:text-stone-100"
                    style={{
                      fontFamily: step.font,
                      fontSize: `${step.size}px`,
                      fontWeight: step.weight,
                      fontStyle: "italic" in step && step.italic ? "italic" : "normal",
                      letterSpacing: step.tracking,
                      lineHeight: 1.32,
                    }}
                  >
                    {step.sample}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Weight Ramp + Numerals & Punctuation */}
          <div className="flex flex-col gap-4">
            <div className="rounded-lg border border-stone-200 bg-white/90 p-4 dark:border-stone-800 dark:bg-stone-900/70">
              <div
                className="mb-2.5 text-[11px] font-semibold tracking-wider text-stone-500 uppercase"
                style={{ fontFamily: FONT_MONO }}
              >
                WEIGHT LADDER · 思源宋体 × NEWSREADER 字重阶梯
              </div>
              <div className="space-y-2">
                {[300, 400, 500, 600, 700, 900].map((w) => (
                  <div
                    key={w}
                    className="flex items-baseline justify-between gap-3 border-b border-stone-100 pb-1.5 last:border-b-0 last:pb-0 dark:border-stone-800/70"
                  >
                    <span
                      className="w-10 shrink-0 text-[11px] text-stone-500"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {w}
                    </span>
                    <span
                      className="flex-1 truncate text-[16px] text-stone-900 dark:text-stone-100"
                      style={{ fontFamily: FONT_SERIF, fontWeight: w }}
                    >
                      Editorial Rhythm 刊物级中英衬线混排
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white/90 p-4 dark:border-stone-800 dark:bg-stone-900/70">
              <div
                className="mb-2 text-[11px] font-semibold tracking-wider text-stone-500 uppercase"
                style={{ fontFamily: FONT_MONO }}
              >
                NUMERALS &amp; PUNCTUATION · 数字与标点
              </div>
              <div className="space-y-2.5">
                <div
                  className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100"
                  style={{ fontFamily: FONT_DISPLAY, fontVariationSettings: displayVariation }}
                >
                  0123456789 · ¥48,920.50 · 99.4%
                </div>
                <div
                  className="text-[14px] leading-relaxed text-stone-700 dark:text-stone-300"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  「单引号」『双引号』《书名号》——破折号……省略号；
                  “Curly Quotes” — em-dash · 1894–2026 &amp; §4.2
                </div>
                <div
                  className="rounded bg-stone-100 px-2.5 py-2 text-[11.5px] leading-relaxed text-stone-700 dark:bg-stone-950 dark:text-stone-300"
                  style={{ fontFamily: FONT_MONO }}
                >
                  <div>0O 1lI [] {"{}"} =&gt; !== :: #2026-11-25T18:15Z</div>
                  <div className="italic text-stone-500">
                    IBM Plex Mono 400 Italic — footnotes &amp; inline comments
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {view === "fragments" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 overflow-y-auto bg-[#FCFBF8] p-6 lg:grid-cols-3 dark:bg-[#141312]">
          {/* Fragment 1: Editorial Card & Buttons */}
          <div className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900/75">
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10.5px] font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-300"
                  style={{ fontFamily: FONT_MONO }}
                >
                  <Sparkles className="size-3" />
                  MONOGRAPH
                </span>
                <span
                  className="text-[11px] text-stone-500"
                  style={{ fontFamily: FONT_MONO }}
                >
                  24 PAGES
                </span>
              </div>
              <h3
                className="mt-3 text-[23px] leading-tight font-semibold text-stone-950 dark:text-stone-50"
                style={{ fontFamily: FONT_DISPLAY, fontVariationSettings: displayVariation }}
              >
                Paper, Ink &amp; <em className="font-normal italic">Pixels</em>
              </h3>
              <p className="mt-1 text-sm font-semibold text-stone-800 dark:text-stone-200">
                纸本气质在屏幕长文里的现代延续
              </p>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-stone-600 dark:text-stone-400">
                结合高对比软衬线标题、光学尺寸正文与冷静等宽注脚，让深度文章与研究报告拥有稳定可信的出版级质感。
              </p>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-stone-200/80 pt-4 dark:border-stone-800">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setView("magazine")}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-stone-900 px-3.5 text-xs font-medium text-stone-50 transition-colors hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200"
                >
                  <BookOpen className="size-3.5" />
                  <span>阅读全文</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView("scale")}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-stone-300 bg-transparent px-3 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  <span>查看字阶</span>
                  <ArrowUpRight className="size-3.5" />
                </button>
              </div>
              <div
                className="flex items-center gap-3 text-[11px] text-stone-500"
                style={{ fontFamily: FONT_MONO }}
              >
                <span>OFL-1.1</span>
                <span>·</span>
                <span>4 WOFF2 FAMILIES</span>
              </div>
            </div>
          </div>

          {/* Fragment 2: Citation & Table Fragment */}
          <div className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900/75">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-900 dark:text-stone-100">
                <Quote className="size-4 text-amber-800 dark:text-amber-300" />
                <span>引文卡片与参考文献表</span>
              </div>
              <div className="mt-3 rounded-md border border-stone-200/80 bg-stone-50/90 p-3.5 dark:border-stone-800 dark:bg-stone-950/60">
                <p className="text-[14px] leading-relaxed italic text-stone-800 dark:text-stone-200">
                  “Optical sizing lets a single family whisper at 13px captions and sing at 48px display headlines.”
                </p>
                <p className="mt-1.5 text-[12.5px] text-stone-600 dark:text-stone-400">
                  光学尺寸让同一字族在小字注脚处稳重清晰，在大标题处收锋锐利。
                </p>
              </div>

              <div className="mt-4">
                <div
                  className="mb-1.5 text-[10.5px] font-medium uppercase tracking-wider text-stone-500"
                  style={{ fontFamily: FONT_MONO }}
                >
                  ROLE MAPPING · 角色分配
                </div>
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                    <tr>
                      <td className="py-1.5 font-medium text-stone-500" style={{ fontFamily: FONT_MONO }}>
                        H1 / Hero
                      </td>
                      <td className="py-1.5 font-semibold" style={{ fontFamily: FONT_DISPLAY }}>
                        Fraunces Variable
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 font-medium text-stone-500" style={{ fontFamily: FONT_MONO }}>
                        EN Body
                      </td>
                      <td className="py-1.5" style={{ fontFamily: FONT_SERIF }}>
                        Newsreader Variable
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 font-medium text-stone-500" style={{ fontFamily: FONT_MONO }}>
                        ZH Body
                      </td>
                      <td className="py-1.5" style={{ fontFamily: FONT_SERIF }}>
                        思源宋体 Noto Serif SC
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1.5 font-medium text-stone-500" style={{ fontFamily: FONT_MONO }}>
                        Data / Code
                      </td>
                      <td className="py-1.5" style={{ fontFamily: FONT_MONO }}>
                        IBM Plex Mono
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Fragment 3: Ready-to-copy CSS Stack */}
          <div className="flex flex-col justify-between rounded-lg border border-stone-200 bg-stone-900 p-5 text-stone-100 dark:border-stone-700 dark:bg-stone-950">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-200">
                  <FileText className="size-3.5 text-amber-300" />
                  <span>推荐 CSS 字体栈</span>
                </span>
                <button
                  type="button"
                  onClick={() => copyText(CSS_SNIPPET, setCopiedCode)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-stone-700 px-2 py-1 text-[11px] text-stone-200 transition-colors hover:bg-stone-800"
                  style={{ fontFamily: FONT_MONO }}
                >
                  {copiedCode ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                  <span>{copiedCode ? "已复制" : "复制"}</span>
                </button>
              </div>
              <pre
                className="mt-3 overflow-x-auto rounded-md bg-black/35 p-3.5 text-[11.5px] leading-relaxed text-stone-200"
                style={{ fontFamily: FONT_MONO }}
              >
                <code>{CSS_SNIPPET}</code>
              </pre>
            </div>

            <div className="mt-4 rounded-md border border-stone-800 bg-stone-800/40 p-3 text-[12px] leading-relaxed text-stone-300">
              <div className="font-semibold text-amber-200">适用场景建议</div>
              <p className="mt-1 text-[12px] text-stone-300">
                深度调研报告、学习指南、专栏刊物、中英双语播客长文与独立出版物。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
