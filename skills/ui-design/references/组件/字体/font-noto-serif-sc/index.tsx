// 来源：https://source.typekit.com/source-han-serif/ | 许可证：SIL OFL 1.1（@fontsource-variable/noto-serif-sc）
// 思源宋体（Noto Serif SC / Source Han Serif Variable）交互式样张卡：涵盖 200–900 可变字重、深度长文阅读页、中英衬线基线混排及真实界面元素。

import "./fonts";
import { useState } from "react";
import { BookOpen, Bookmark, Check, Copy, RotateCcw } from "lucide-react";
import { VariantTabs } from "@/lib/variant-tabs";
import { cn } from "@/lib/utils";

const FONT_FAMILY = "'Noto Serif SC Variable', serif";

const TABS = [
  { key: "overview", label: "综合样张" },
  { key: "reading", label: "深度长文页" },
  { key: "scale", label: "字重与混排" },
  { key: "playground", label: "实时试打" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const SERIF_WEIGHTS = [
  { value: 200, name: "ExtraLight", zh: "极细", role: "超大图说与轻盈扉页" },
  { value: 300, name: "Light", zh: "细宋", role: "副标题与长篇旁注" },
  { value: 400, name: "Regular", zh: "常规", role: "深度长文阅读正文" },
  { value: 500, name: "Medium", zh: "中等", role: "引文、目录与按钮" },
  { value: 600, name: "SemiBold", zh: "半粗", role: "章节小标题与重点词" },
  { value: 700, name: "Bold", zh: "粗宋", role: "专栏标题与新闻头条" },
  { value: 800, name: "ExtraBold", zh: "特粗", role: "杂志封面主标题" },
  { value: 900, name: "Black", zh: "特黑", role: "高冲击海报大字" },
] as const;

const EDITIONS = [
  { issue: "Vol. 18", title: "屏幕时代的现代明朝体演进", weight: "400 / 700", words: "6,420 字" },
  { issue: "Vol. 19", title: "长文排版中的行高与栏宽控制", weight: "400 / 600", words: "4,850 字" },
  { issue: "Vol. 20", title: "中英衬线混排的光学基线微调", weight: "300 / 800", words: "5,190 字" },
];

const PRESETS = [
  {
    label: "编辑部长文",
    text: "思源宋体（Noto Serif SC / Source Han Serif）由 Google 与 Adobe 联合打造，横细竖粗比例舒展克制，在 400 字重下呈现沉静耐读的书刊节奏，700–900 字重则自带杂志大标题的庄重张力。",
  },
  {
    label: "中英衬线混排",
    text: "现代编辑部排版讲究 Editorial Rhythm：当中文思源宋体与西文衬线在 16px–20px 并排阅读时，标点、数字（2026年11月 · 第 42 期）与基线能够自然衔接。",
  },
  {
    label: "数字与引文",
    text: "“好的排版应当像一块透明的水晶杯，盛放思想而不喧宾夺主。”——比阿特丽斯·沃德（Beatrice Warde），1930年 · 第 0123456789 号馆藏。",
  },
];

export default function FontNotoSerifScDemo() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [heroWeight, setHeroWeight] = useState(700);
  const [copied, setCopied] = useState(false);

  // Reading view state
  const [readingSize, setReadingSize] = useState<15 | 17 | 19>(17);
  const [bookmarked, setBookmarked] = useState(false);

  // Playground state
  const [sampleText, setSampleText] = useState(PRESETS[0].text);
  const [playWeight, setPlayWeight] = useState(400);
  const [playSize, setPlaySize] = useState(22);
  const [playLeading, setPlayLeading] = useState(1.8);
  const [playTracking, setPlayTracking] = useState(0.01);

  const handleCopy = () => {
    navigator.clipboard?.writeText(`font-family: ${FONT_FAMILY};`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-xl border bg-background text-foreground">
      {/* Top Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="text-sm font-bold tracking-tight text-foreground"
            style={{ fontFamily: FONT_FAMILY }}
          >
            思源宋体 · Noto Serif SC
          </span>
          <span className="hidden rounded-md border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-flex">
            Variable 200–900 · Source Han Serif 同源
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            title="复制 CSS font-family"
          >
            <span className="max-w-[190px] truncate">{FONT_FAMILY}</span>
            {copied ? (
              <Check className="size-3 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="size-3" />
            )}
          </button>
        </div>

        <VariantTabs items={TABS} value={tab} onChange={setTab} ariaLabel="思源宋体样张视图" />
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto" style={{ fontFamily: FONT_FAMILY }}>
        {tab === "overview" && (
          <div className="grid h-full grid-cols-1 divide-y lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Editorial Display + Body + Weight Slider */}
            <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="rounded bg-stone-200/80 px-2 py-0.5 font-sans text-[11px] font-medium text-stone-800 dark:bg-stone-800 dark:text-stone-200">
                      现代人文宋体标杆
                    </span>
                    <span>SIL OFL 1.1 · 200–900 可变字重</span>
                  </div>
                  <label className="flex items-center gap-2 font-sans text-xs text-muted-foreground">
                    <span>标题字重</span>
                    <input
                      type="range"
                      min={200}
                      max={900}
                      step={10}
                      value={heroWeight}
                      onChange={(e) => setHeroWeight(Number(e.target.value))}
                      className="h-1.5 w-24 cursor-pointer accent-foreground"
                    />
                    <span className="w-8 font-mono font-medium text-foreground tabular-nums">
                      {heroWeight}
                    </span>
                  </label>
                </div>

                <h1
                  className="text-[34px] leading-[1.24] tracking-[-0.01em] text-foreground sm:text-[40px]"
                  style={{ fontWeight: heroWeight }}
                >
                  横细竖粗之间，自有书卷气度
                  <span
                    className="mt-1 block text-[20px] text-muted-foreground sm:text-[24px]"
                    style={{ fontWeight: Math.max(200, heroWeight - 300) }}
                  >
                    Modern Humanist Songti for Editorial Reading
                  </span>
                </h1>

                <p className="max-w-[58ch] text-[15.5px] leading-[1.85] font-normal text-foreground/85">
                  思源宋体与 Adobe Source Han Serif SC 为同一套 Pan-CJK 字形设计。400 字重适合深度长文与调研报告，笔画端庄沉稳不刺眼；600–900 字重则能在专题封面与编辑部大标题中展现极强的雕版力量感。
                </p>
              </div>

              {/* Numerals, Punctuation & Weight Quick Switch */}
              <div className="space-y-2.5">
                <div className="rounded-lg border bg-stone-50/70 px-3.5 py-2.5 dark:bg-stone-900/40">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[18px] font-medium tracking-wide text-foreground tabular-nums">
                      0123456789 · 二〇二六年 · ¥1,680.00
                    </span>
                    <span className="text-xs text-muted-foreground">中英衬线基线对齐</span>
                  </div>
                  <div className="mt-1 text-[13px] text-muted-foreground">
                    《思源宋体》「现代明朝体」——“横细竖粗，舒展克制”；！？：……（Vol. 24 · Editorial）
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    { w: 200, label: "200 极细" },
                    { w: 400, label: "400 正文" },
                    { w: 600, label: "600 小标题" },
                    { w: 900, label: "900 重黑" },
                  ].map((item) => (
                    <button
                      key={item.w}
                      type="button"
                      onClick={() => setHeroWeight(item.w)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-2.5 py-2 text-left transition-colors",
                        heroWeight === item.w
                          ? "border-foreground bg-foreground text-background"
                          : "bg-card text-foreground hover:bg-muted/50",
                      )}
                    >
                      <div className="text-lg leading-none" style={{ fontWeight: item.w }}>
                        明朝宋体
                      </div>
                      <div
                        className={cn(
                          "mt-1 font-sans text-[10px]",
                          heroWeight === item.w ? "text-background/75" : "text-muted-foreground",
                        )}
                      >
                        {item.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Editorial UI Fragment (Buttons, Table, Quote, Code) */}
            <div className="flex flex-col justify-between gap-3.5 bg-muted/15 p-5 lg:col-span-5">
              <div className="space-y-3">
                {/* Editorial Quote & Controls */}
                <div className="rounded-xl border bg-card p-3.5 shadow-2xs">
                  <blockquote className="border-l-2 border-foreground/70 pl-3 text-[13.5px] leading-[1.75] text-foreground/90">
                    “同一款字体在 400 常规体里娓娓道来，在 800 粗体里一锤定音，这是可变宋体最迷人的层次感。”
                  </blockquote>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted-foreground">—— 排版手记 · 注 [1]</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setBookmarked((v) => !v)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                          bookmarked
                            ? "border-foreground bg-foreground text-background"
                            : "bg-background text-foreground hover:bg-muted",
                        )}
                      >
                        <Bookmark className="size-3" />
                        {bookmarked ? "已收藏" : "收藏文章"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab("reading")}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background hover:opacity-90"
                      >
                        <BookOpen className="size-3" />
                        沉浸阅读
                      </button>
                    </div>
                  </div>
                </div>

                {/* Publication Index Table */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-2xs">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/40 text-[11px] font-semibold text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2">期号</th>
                        <th className="px-2 py-2">刊物目录</th>
                        <th className="px-3 py-2 text-right">篇幅</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {EDITIONS.map((e) => (
                        <tr key={e.issue} className="hover:bg-muted/25">
                          <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">
                            {e.issue}
                          </td>
                          <td className="px-2 py-2 font-medium text-foreground">{e.title}</td>
                          <td className="px-3 py-2 text-right text-[11px] text-muted-foreground tabular-nums">
                            {e.words}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Code / CSS Snippet */}
              <div className="rounded-xl border bg-neutral-950 p-3 text-neutral-100 dark:bg-neutral-900">
                <div className="mb-1 flex items-center justify-between font-sans text-[10px] text-neutral-400">
                  <span>长文与标题字体栈</span>
                  <span className="font-mono">editorial.css</span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-neutral-200">
                  <code>{`--font-serif: 'Noto Serif SC Variable', serif;
/* 正文 400 · 小标题 600 · 封面主标题 700–900 */`}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {tab === "reading" && (
          <div className="mx-auto max-w-4xl space-y-4 px-6 py-5">
            {/* Reading Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-semibold tracking-wider text-foreground uppercase">
                  深度评论 · ESSAY NO.24
                </span>
                <span>·</span>
                <span>2026 年 11 月 25 日</span>
              </div>
              <div className="flex items-center gap-2 font-sans text-xs">
                <span className="text-muted-foreground">正文字号</span>
                {([15, 17, 19] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setReadingSize(sz)}
                    className={cn(
                      "cursor-pointer rounded border px-2 py-0.5 font-mono text-[11px]",
                      readingSize === sz
                        ? "border-foreground bg-foreground text-background"
                        : "bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {sz}px
                  </button>
                ))}
              </div>
            </div>

            <article className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3.5 lg:col-span-8">
                <h2 className="text-3xl leading-[1.3] font-bold tracking-tight text-foreground">
                  在数字屏幕上重建纸质刊物的沉静阅读秩序
                </h2>
                <p
                  className="leading-[1.9] font-normal text-foreground/90"
                  style={{ fontSize: `${readingSize}px` }}
                >
                  <span className="float-left mr-2.5 mt-1 text-4xl leading-none font-bold text-foreground">
                    长
                  </span>
                  期以来，屏幕阅读被默认交给了无衬线黑体，但当文章超过三千字、需要读者慢下来思辨时，宋体的水平笔画导向与收放有度的撇捺，反而能为眼睛提供更自然的换行锚点。思源宋体（Source Han Serif）保留了雕版明朝体的起收笔细节，同时针对高分屏微调了横画粗细，确保在 15px–19px 下不发虚。
                </p>

                <blockquote className="rounded-r-lg border-l-2 border-foreground/70 bg-muted/30 px-4 py-2.5 text-[15px] leading-[1.85] font-medium text-foreground/85">
                  “中文长文与英文 <span className="italic">Editorial Serif</span> 混排时，将正文控制在 400 字重、行高设为 1.85、单行字数控制在 34–40 个汉字，是最不易疲劳的黄金比例。”
                </blockquote>

                <p
                  className="leading-[1.9] font-normal text-foreground/85"
                  style={{ fontSize: `${readingSize}px` }}
                >
                  而在章节层级上，只需将同一字体文件切至 <strong className="font-semibold text-foreground">600 SemiBold</strong> 或{" "}
                  <strong className="font-bold text-foreground">800 ExtraBold</strong>，无需引入第二套展示字体，即可在目录、引文与标题间建立清晰而克制的视觉阶梯。<sup>[1]</sup>
                </p>
              </div>

              {/* Margin Notes & Footnotes */}
              <aside className="flex flex-col justify-between gap-4 border-t pt-4 text-xs text-muted-foreground lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                <div className="space-y-3">
                  <div className="font-semibold text-foreground">旁注与脚注</div>
                  <p className="leading-[1.75]">
                    <span className="font-mono text-foreground">[1]</span> Google Noto Serif SC 与 Adobe Source Han Serif SC 共享同一套 Pan-CJK 字形，通过{" "}
                    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
                      @fontsource-variable/noto-serif-sc
                    </code>{" "}
                    即可按需分片自托管。
                  </p>
                  <p className="leading-[1.75]">
                    <span className="font-mono text-foreground">[2]</span> 推荐搭配：大标题 700–900、小标题 600、正文 400、图注 300。
                  </p>
                </div>

                <div className="rounded-lg border bg-muted/25 p-3">
                  <div className="font-semibold text-foreground">本文排版参数</div>
                  <div className="mt-1.5 space-y-1 font-mono text-[11px] tabular-nums">
                    <div>font-weight: 400 / 700</div>
                    <div>font-size: {readingSize}px</div>
                    <div>line-height: 1.90</div>
                  </div>
                </div>
              </aside>
            </article>
          </div>
        )}

        {tab === "scale" && (
          <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
            {/* Weight Ladder 200-900 */}
            <div className="space-y-2 lg:col-span-7">
              <div className="flex items-center justify-between border-b pb-2 font-sans">
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  200–900 连续可变字重阶梯
                </h2>
                <span className="font-mono text-[11px] text-muted-foreground">wght: 200 → 900</span>
              </div>
              <div className="divide-y rounded-xl border bg-card">
                {SERIF_WEIGHTS.map((w) => (
                  <div key={w.value} className="flex items-baseline gap-3 px-3.5 py-2">
                    <div className="flex w-28 shrink-0 items-center gap-1.5 font-sans text-xs text-muted-foreground">
                      <span className="font-mono font-semibold text-foreground tabular-nums">
                        {w.value}
                      </span>
                      <span>{w.zh}</span>
                    </div>
                    <div
                      className="min-w-0 flex-1 truncate text-[17px] text-foreground"
                      style={{ fontWeight: w.value }}
                    >
                      山川异域，风月同天 · Editorial Serif {w.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Baseline & Punctuation Showcase */}
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-xl border bg-card p-4">
                <div className="mb-2 font-sans text-xs font-semibold text-muted-foreground">
                  中英衬线基线对齐观察
                </div>
                <div className="relative space-y-2 py-2">
                  <div className="border-b border-dashed border-rose-500/45 pb-1 text-2xl leading-none font-normal text-foreground">
                    思源宋体 Typography 2026
                  </div>
                  <div className="border-b border-dashed border-rose-500/45 pb-1 text-2xl leading-none font-semibold text-foreground">
                    明朝衬线 Newsreader &amp; Serif
                  </div>
                  <div className="border-b border-dashed border-rose-500/45 pb-1 text-2xl leading-none font-extrabold text-foreground">
                    编辑标题 Source Han 0123
                  </div>
                </div>
                <p className="mt-2 font-sans text-[11px] text-muted-foreground">
                  虚线标示文本基线位置，可见中文字面底缘与西文衬线基线贴合自然。
                </p>
              </div>

              <div className="rounded-xl border bg-muted/25 p-4 text-xs">
                <div className="mb-1.5 font-sans font-semibold text-foreground">数字与标点检验</div>
                <div className="text-lg font-medium tracking-wide text-foreground tabular-nums">
                  0123456789 · 一二三四五六七八九十
                </div>
                <div className="mt-1.5 text-sm leading-relaxed text-foreground/80">
                  《书名号》「直角引号」『双引号』——破折号……省略号！？：；、。
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "playground" && (
          <div className="flex h-full flex-col gap-4 p-5">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-muted/25 px-4 py-3 font-sans text-xs">
              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字重</span>
                <input
                  type="range"
                  min={200}
                  max={900}
                  step={10}
                  value={playWeight}
                  onChange={(e) => setPlayWeight(Number(e.target.value))}
                  className="w-24 cursor-pointer accent-foreground"
                />
                <span className="w-8 font-mono tabular-nums">{playWeight}</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字号</span>
                <input
                  type="range"
                  min={12}
                  max={56}
                  value={playSize}
                  onChange={(e) => setPlaySize(Number(e.target.value))}
                  className="w-24 cursor-pointer accent-foreground"
                />
                <span className="w-10 font-mono tabular-nums">{playSize}px</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">行高</span>
                <input
                  type="range"
                  min={1.3}
                  max={2.2}
                  step={0.05}
                  value={playLeading}
                  onChange={(e) => setPlayLeading(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-foreground"
                />
                <span className="w-9 font-mono tabular-nums">{playLeading.toFixed(2)}</span>
              </label>

              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">字距</span>
                <input
                  type="range"
                  min={-0.02}
                  max={0.14}
                  step={0.01}
                  value={playTracking}
                  onChange={(e) => setPlayTracking(Number(e.target.value))}
                  className="w-20 cursor-pointer accent-foreground"
                />
                <span className="w-12 font-mono tabular-nums">{playTracking.toFixed(2)}em</span>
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
                    setPlayWeight(400);
                    setPlaySize(22);
                    setPlayLeading(1.8);
                    setPlayTracking(0.01);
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
              aria-label="思源宋体试打输入框"
              className="min-h-0 flex-1 resize-none rounded-xl border bg-card p-5 text-foreground outline-none focus:border-foreground/40"
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: playWeight,
                fontSize: `${playSize}px`,
                lineHeight: playLeading,
                letterSpacing: `${playTracking}em`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
